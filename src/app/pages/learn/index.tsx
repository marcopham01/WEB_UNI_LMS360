import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon as CheckCircleSolidIcon } from "@heroicons/react/24/solid";
import { toast } from "sonner";

import useLessonProgress from "../course-structure/hooks/useLessonProgress";
import CoursesApi, { LearningStructureType } from "@/apis/modules/courses";
import { courseSectionApi } from "@/apis/modules/course_sections";
import ViewH5PContentComponent from "@/components/shared/h5p/ViewH5PContentComponent";
import { UniButton } from "@/components/shared/UniButton";
import { Spinner } from "@/components/ui";

/**
 * Màn HỌC của sinh viên (US-TL-04, docs/11 §1) — TÁCH khỏi màn soạn của GV.
 * Read-only: chỉ phát bài giảng đã công bố qua H5PPlayerUI; KHÔNG có nút
 * thêm/sửa/xóa/xuất bản/kéo-thả/picker. SV đánh dấu hoàn thành Bài đang xem.
 *
 * Vào màn qua `/learn/:sectionId` (sectionId = Lớp học phần). Bridge
 * `getMaterials(sectionId)` resolve shadow h5p_course → course_id (giống màn
 * soạn của GV) rồi dùng course_id cho structure + tiến độ.
 */

/** 1 bài giảng H5P (metadata) trả về từ GET /gd/v3/h5p/contents. */
type H5pContentItem = {
  id?: number | string;
  content_id?: string;
  h5p_content_id?: string;
  title?: string;
  name?: string;
  stt?: number;
  is_published?: boolean;
  part_id?: number | string | null;
};

type Selection =
  | { level: 1; chapter: LearningStructureType }
  | {
      level: 2;
      chapter: LearningStructureType;
      lesson: LearningStructureType;
    }
  | null;

/** Chỉ giữ node đã công bố (BR-SG-07): Chương và Bài con đều phải published. */
const filterPublished = (
  items: LearningStructureType[],
): LearningStructureType[] =>
  items
    .filter((chapter) => chapter.is_published)
    .map((chapter) => ({
      ...chapter,
      children: (chapter.children || []).filter((l) => l.is_published),
    }));

const getH5pContentId = (c: H5pContentItem): string =>
  String(c.content_id ?? c.h5p_content_id ?? c.id ?? "");

const LearnPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sectionId } = useParams<{ sectionId: string }>();

  const [courseId, setCourseId] = useState<string | undefined>();
  const [resolving, setResolving] = useState(true);
  const [resolveError, setResolveError] = useState(false);

  const [tree, setTree] = useState<LearningStructureType[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selection, setSelection] = useState<Selection>(null);
  const [loadingStructure, setLoadingStructure] = useState(false);
  const [structureError, setStructureError] = useState(false);

  const [contents, setContents] = useState<H5pContentItem[]>([]);
  const [loadingContents, setLoadingContents] = useState(false);
  const [playingContentId, setPlayingContentId] = useState<string | null>(null);

  const [markingBusy, setMarkingBusy] = useState(false);
  const autoOpenedRef = useRef(false);

  const {
    progress,
    completedSet,
    fetchProgress,
    markComplete,
    unmarkComplete,
  } = useLessonProgress(courseId);

  // ── Bước 1: resolve shadow course_id từ sectionId (bridge per-subject). ──
  useEffect(() => {
    let cancelled = false;
    autoOpenedRef.current = false;
    setCourseId(undefined);
    setSelection(null);
    setResolveError(false);
    if (!sectionId) {
      setResolving(false);
      return;
    }
    setResolving(true);
    courseSectionApi
      .getMaterials(sectionId)
      .then((materials) => {
        if (cancelled) return;
        setCourseId(materials.course_id);
      })
      .catch(() => {
        if (cancelled) return;
        setResolveError(true);
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sectionId]);

  // ── Bước 2: khi đã có course_id → tải cấu trúc (đã lọc published) + tiến độ. ──
  useEffect(() => {
    if (courseId) fetchStructure(courseId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const fetchStructure = async (cid: string) => {
    setLoadingStructure(true);
    setStructureError(false);
    try {
      const res = await CoursesApi.getStructureContent({ course_id: cid });
      const published = filterPublished(res.items || []);
      setTree(published);
      const prog = await fetchProgress();
      autoOpenFirstLesson(published, prog?.first_incomplete_structure_id);
    } catch {
      setStructureError(true);
    } finally {
      setLoadingStructure(false);
    }
  };

  /** Auto-open Bài đầu tiên chưa hoàn thành (first_incomplete). Khóa rỗng → giữ empty. */
  const autoOpenFirstLesson = (
    items: LearningStructureType[],
    firstIncompleteId: number | null | undefined,
  ) => {
    if (autoOpenedRef.current) return;
    autoOpenedRef.current = true;

    const flat: {
      chapter: LearningStructureType;
      lesson: LearningStructureType;
    }[] = [];
    items.forEach((chapter) => {
      (chapter.children || []).forEach((lesson) => {
        flat.push({ chapter, lesson });
      });
    });
    if (flat.length === 0) return;

    let target =
      firstIncompleteId != null
        ? flat.find((x) => x.lesson.id === firstIncompleteId)
        : undefined;
    if (!target) target = flat[0];

    setExpanded((e) => new Set(e).add(target!.chapter.id.toString()));
    setSelection({
      level: 2,
      chapter: target!.chapter,
      lesson: target!.lesson,
    });
  };

  // ── Tải bài giảng đã công bố của Bài đang chọn. ──
  useEffect(() => {
    if (!courseId || selection?.level !== 2) {
      setContents([]);
      return;
    }
    let cancelled = false;
    const partId = selection.lesson.id;
    setLoadingContents(true);
    setPlayingContentId(null);
    CoursesApi.getContentCourse({
      course_id: courseId,
      page_id: 1,
      per_page: -1,
      part_id: partId,
    })
      .then((res) => {
        if (cancelled) return;
        const raw = (res.data?.h5p_contents ?? []) as H5pContentItem[];
        const scoped = raw.filter(
          (c) =>
            c.is_published &&
            (c.part_id === undefined ||
              c.part_id === null ||
              String(c.part_id) === String(partId)),
        );
        scoped.sort((a, b) => (a.stt ?? 0) - (b.stt ?? 0));
        setContents(scoped);
      })
      .catch(() => {
        if (!cancelled) toast.error(t("hoc_tap.errors.load_failed"));
      })
      .finally(() => {
        if (!cancelled) setLoadingContents(false);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, selection, t]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectChapter = (chapter: LearningStructureType) => {
    setSelection({ level: 1, chapter });
    toggleExpand(chapter.id.toString());
  };

  const handleSelectLesson = (
    chapter: LearningStructureType,
    lesson: LearningStructureType,
  ) => {
    setSelection({ level: 2, chapter, lesson });
  };

  const handleToggleComplete = async () => {
    if (selection?.level !== 2 || markingBusy) return;
    const lessonId = selection.lesson.id;
    const isDone = completedSet.has(lessonId);
    setMarkingBusy(true);
    try {
      if (isDone) {
        await unmarkComplete(lessonId);
        toast.success(t("hoc_tap.progress.unmarked"));
      } else {
        await markComplete(lessonId);
        toast.success(t("hoc_tap.progress.marked"));
      }
    } catch (error) {
      console.error("Error toggling lesson completion:", error);
      toast.error(t("hoc_tap.progress.toggle_failed"));
    } finally {
      setMarkingBusy(false);
    }
  };

  if (!sectionId) {
    return <CenteredMessage text={t("hoc_tap.errors.missing_course")} />;
  }

  if (resolving) {
    return <CenteredSpinner text={t("hoc_tap.states.resolving")} />;
  }

  if (resolveError || !courseId) {
    return (
      <CenteredMessage
        text={t("hoc_tap.errors.resolve_failed")}
        action={
          <UniButton variant="outline" onClick={() => navigate(-1)}>
            {t("hoc_tap.actions.back")}
          </UniButton>
        }
      />
    );
  }

  if (loadingStructure) {
    return <CenteredSpinner text={t("hoc_tap.states.loading")} />;
  }

  if (structureError) {
    return (
      <CenteredMessage
        text={t("hoc_tap.errors.load_failed")}
        action={
          <UniButton variant="outline" onClick={() => fetchStructure(courseId)}>
            {t("hoc_tap.actions.retry")}
          </UniButton>
        }
      />
    );
  }

  return (
    <div className="dark:bg-dark-900 flex h-screen bg-gray-50">
      {/* ===== Sidebar: cây Chương→Bài (chỉ node đã công bố, KHÔNG nút soạn) ===== */}
      <div className="dark:border-dark-600 dark:bg-dark-800 flex h-full w-80 flex-col overflow-y-auto border-r border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-2 p-4">
          <UniButton
            variant="ghost"
            icon={<ArrowLeftIcon className="h-4 w-4" />}
            onClick={() => navigate(-1)}
          >
            {t("hoc_tap.actions.back")}
          </UniButton>
        </div>
        <div className="px-4 pb-2">
          <span className="font-bold text-gray-900 dark:text-white">
            {t("hoc_tap.toc")}
          </span>
        </div>

        {/* Thanh tiến độ x/y bài + percent (docs/11 §7.2). */}
        {progress && progress.total > 0 && (
          <div className="dark:border-dark-600 border-b border-gray-100 px-4 pb-3">
            <div className="dark:text-dark-200 mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-600">
              <CheckCircleSolidIcon className="h-4 w-4 text-emerald-500" />
              <span>
                {t("hoc_tap.progress.summary", {
                  completed: progress.completed,
                  total: progress.total,
                  percent: Math.round(progress.percent),
                })}
              </span>
            </div>
            <div className="dark:bg-dark-600 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
        )}

        <div className="py-2">
          {tree.length === 0 && (
            <p className="dark:text-dark-300 px-4 py-6 text-center text-sm text-gray-500">
              {t("hoc_tap.structure.empty")}
            </p>
          )}

          {tree.map((chapter) => {
            const chapterIdStr = chapter.id.toString();
            const isExpanded = expanded.has(chapterIdStr);
            const isChapterActive =
              selection?.level === 1 && selection.chapter.id === chapter.id;

            return (
              <div key={chapter.id} className="select-none">
                <div
                  className={`flex cursor-pointer items-center gap-2 p-3 font-semibold transition-colors ${
                    isChapterActive
                      ? "bg-primary-500 text-white"
                      : "hover:bg-primary-50 dark:hover:bg-dark-700 dark:text-dark-100 text-gray-800"
                  }`}
                  onClick={() => handleSelectChapter(chapter)}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(chapterIdStr);
                    }}
                    className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                  >
                    {isExpanded ? (
                      <ChevronDownIcon className="h-4 w-4" />
                    ) : (
                      <ChevronRightIcon className="h-4 w-4" />
                    )}
                  </button>
                  <span className="flex-1 text-sm">
                    {chapter.structure_name}
                  </span>
                </div>

                {isExpanded && (
                  <div>
                    {(chapter.children?.length ?? 0) === 0 && (
                      <p className="dark:text-dark-300 px-10 py-3 text-xs text-gray-400">
                        {t("hoc_tap.structure.empty_lessons")}
                      </p>
                    )}
                    {chapter.children?.map((lesson) => {
                      const isLessonActive =
                        selection?.level === 2 &&
                        selection.lesson.id === lesson.id;
                      const isLessonDone = completedSet.has(lesson.id);
                      return (
                        <div
                          key={lesson.id}
                          className={`flex cursor-pointer items-center gap-2 py-3 pr-3 pl-10 text-sm transition-colors ${
                            isLessonActive
                              ? "bg-primary-50 dark:bg-dark-700 text-primary-600 dark:text-primary-400 border-primary-500 border-l-4"
                              : "dark:text-dark-100 dark:hover:bg-dark-700 text-gray-700 hover:bg-gray-50"
                          }`}
                          onClick={() => handleSelectLesson(chapter, lesson)}
                        >
                          {isLessonDone && (
                            <CheckCircleSolidIcon
                              className="h-4 w-4 shrink-0 text-emerald-500"
                              title={t("hoc_tap.progress.completed_badge")}
                            />
                          )}
                          <span className="flex-1">
                            {lesson.structure_name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== Right panel: nội dung học (read-only) ===== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          {!selection && (
            <div className="p-6">
              <div className="dark:bg-dark-800 dark:text-dark-300 rounded-lg bg-white p-8 text-center text-gray-500 shadow-sm">
                {t("hoc_tap.content.select_lesson_prompt")}
              </div>
            </div>
          )}

          {selection?.level === 1 && (
            <div className="p-6">
              <div className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                {selection.chapter.structure_name}
              </div>
              {(selection.chapter.children?.length ?? 0) === 0 ? (
                <p className="dark:text-dark-300 text-sm text-gray-400">
                  {t("hoc_tap.structure.empty_lessons")}
                </p>
              ) : (
                <ul className="space-y-2">
                  {selection.chapter.children?.map((lesson) => (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        className="text-primary-600 dark:text-primary-400 text-sm hover:underline"
                        onClick={() =>
                          handleSelectLesson(selection.chapter, lesson)
                        }
                      >
                        {lesson.structure_name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {selection?.level === 2 && (
            <div className="flex h-full flex-col">
              {/* Header: breadcrumb + nút "Đã hoàn thành / Bỏ đánh dấu" (SV). */}
              <div className="dark:border-dark-600 dark:bg-dark-800 flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-6 py-4">
                <nav className="dark:text-dark-300 text-sm text-gray-500">
                  <span>{selection.chapter.structure_name}</span>
                  <span className="mx-2">›</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selection.lesson.structure_name}
                  </span>
                </nav>

                <div className="ml-auto">
                  {completedSet.has(selection.lesson.id) ? (
                    <UniButton
                      variant="outline"
                      disabled={markingBusy}
                      icon={
                        <CheckCircleSolidIcon className="h-4 w-4 text-emerald-500" />
                      }
                      onClick={handleToggleComplete}
                    >
                      {t("hoc_tap.progress.unmark_btn")}
                    </UniButton>
                  ) : (
                    <UniButton
                      variant="primary"
                      disabled={markingBusy}
                      icon={<CheckCircleIcon className="h-4 w-4" />}
                      onClick={handleToggleComplete}
                    >
                      {t("hoc_tap.progress.mark_btn")}
                    </UniButton>
                  )}
                </div>
              </div>

              <div className="flex-1 px-6 py-4">
                {playingContentId ? (
                  <div>
                    <div className="mb-4">
                      <UniButton
                        variant="outline"
                        icon={<ArrowLeftIcon className="h-4 w-4" />}
                        onClick={() => setPlayingContentId(null)}
                      >
                        {t("hoc_tap.actions.back")}
                      </UniButton>
                    </div>
                    <ViewH5PContentComponent contentId={playingContentId} />
                  </div>
                ) : loadingContents ? (
                  <div className="flex items-center justify-center gap-3 p-12">
                    <Spinner color="primary" />
                    <span className="dark:text-dark-300 text-sm text-gray-500">
                      {t("hoc_tap.states.loading")}
                    </span>
                  </div>
                ) : contents.length === 0 ? (
                  <p className="dark:border-dark-600 dark:bg-dark-800 dark:text-dark-300 rounded-lg border border-dashed border-gray-200 bg-white px-4 py-6 text-center text-sm text-gray-400">
                    {t("hoc_tap.content.empty_section")}
                  </p>
                ) : (
                  <div className="space-y-3">
                    <p className="dark:text-dark-100 text-sm font-medium text-gray-700">
                      {t("hoc_tap.content.lesson_contents")} ({contents.length})
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {contents.map((content) => {
                        const cid = getH5pContentId(content);
                        const title =
                          content.title ||
                          content.name ||
                          selection.lesson.structure_name;
                        return (
                          <div
                            key={String(
                              content.id ?? content.content_id ?? cid,
                            )}
                            className="dark:border-dark-600 dark:bg-dark-800 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                          >
                            <h3 className="line-clamp-2 font-semibold text-gray-900 dark:text-white">
                              {title}
                            </h3>
                            <UniButton
                              variant="primary"
                              icon={<PlayIcon className="h-4 w-4" />}
                              onClick={() => cid && setPlayingContentId(cid)}
                            >
                              {t("hoc_tap.content.play")}
                            </UniButton>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CenteredSpinner = ({ text }: { text: string }) => (
  <div className="dark:bg-dark-900 flex h-screen flex-col items-center justify-center gap-3 bg-gray-50">
    <Spinner color="primary" />
    <span className="dark:text-dark-300 text-sm text-gray-600">{text}</span>
  </div>
);

const CenteredMessage = ({
  text,
  action,
}: {
  text: string;
  action?: React.ReactNode;
}) => (
  <div className="dark:bg-dark-900 flex h-screen flex-col items-center justify-center gap-3 bg-gray-50">
    <p className="dark:text-dark-300 text-sm text-gray-600">{text}</p>
    {action}
  </div>
);

export default LearnPage;
