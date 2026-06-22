import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { BackButton } from "@/components/shared/BackButton";
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  EyeIcon,
  EyeSlashIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon as CheckCircleSolidIcon } from "@heroicons/react/24/solid";

import { toast } from "sonner";
import useContent from "./hooks/useContent";
import useLessonProgress from "./hooks/useLessonProgress";
import ListContent, { ListContentRef } from "./components/ui/ListContent";
import DocList, { DocListRef } from "./components/docs/DocList";
import AddMaterialModal, {
  MaterialTab,
} from "./components/docs/AddMaterialModal";
import { DocScope } from "./hooks/useDocs";
import AddNewStructure, {
  AddNewStructureRef,
} from "./components/ui/AddNewStructure";
import EditStructureModal, {
  EditStructureModalRef,
} from "./components/ui/EditStructureModal";
import CreateH5PComponent from "@/components/shared/h5p/CreateH5PComponent";
import ContentTypePicker from "@/components/shared/h5p/ContentTypePicker";
import ViewH5PContentComponent from "@/components/shared/h5p/ViewH5PContentComponent";
import { UniButton } from "@/components/shared/UniButton";
import { Spinner } from "@/components/ui";
import ExitWarningModal from "@/components/shared/modal/ExitWarningModal";

import { LearningStructureType } from "@/apis/modules/courses";

type Selection =
  | {
      level: 1;
      chapter: LearningStructureType;
    }
  | {
      level: 2;
      chapter: LearningStructureType;
      lesson: LearningStructureType;
    }
  | null;

const DetailCourse = () => {
  const { t } = useTranslation();
  const { id: courseId } = useParams<{ id: string }>();

  const [mode, setMode] = useState<"" | "h5p_create">("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedLibrary, setSelectedLibrary] = useState<string | undefined>();
  const [tree, setTree] = useState<LearningStructureType[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selection, setSelection] = useState<Selection>(null);
  const [playingContentId, setPlayingContentId] = useState<string | null>(null);
  const [loadingStructure, setLoadingStructure] = useState(false);
  const [structureError, setStructureError] = useState(false);

  const [deleteInfo, setDeleteInfo] = useState<{
    structureId: number;
    structureName: string;
  } | null>(null);

  const {
    getStructureContent,
    deleteStructureContent,
    updateStructureContent,
  } = useContent();

  // Tiến độ hoàn thành Bài học chỉ để HIỂN THỊ (✓ + x/y) trên màn soạn của GV.
  // Hành vi ĐÁNH DẤU hoàn thành thuộc về SINH VIÊN → màn Học (`/learn/:sectionId`),
  // KHÔNG còn ở màn soạn (docs/11 §1, US-TL-04). Vì vậy chỉ lấy progress để xem,
  // bỏ markComplete/unmarkComplete khỏi đây.
  const { progress, completedSet, fetchProgress } = useLessonProgress(courseId);
  // Chỉ auto-open 1 lần/khóa (không ghi đè lựa chọn người dùng sau đó).
  const autoOpenedRef = useRef(false);

  // Modal upload "Tài liệu số" (chỉ còn tab tải tài liệu — H5P thêm qua picker).
  const [materialModal, setMaterialModal] = useState<{
    scope: DocScope;
    initialTab: MaterialTab;
    /** Callback refetch danh sách tài liệu sau khi upload xong. */
    onUploaded: () => void;
  } | null>(null);

  const addNewStructureRef = useRef<AddNewStructureRef>(null);
  const editStructureRef = useRef<EditStructureModalRef>(null);
  const listContentRef = useRef<ListContentRef>(null);
  const courseDocListRef = useRef<DocListRef>(null);

  useEffect(() => {
    if (courseId) {
      autoOpenedRef.current = false;
      fetchStructure();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const fetchStructure = async () => {
    if (!courseId) return;
    setLoadingStructure(true);
    setStructureError(false);
    try {
      const items = await getStructureContent(courseId);
      setTree(items || []);
      // Re-sync the current selection with refreshed data so titles stay fresh.
      setSelection((prev) => {
        if (!prev) return prev;
        const chapter = (items || []).find((c) => c.id === prev.chapter.id);
        if (!chapter) return null;
        if (prev.level === 1) {
          return { level: 1, chapter };
        }
        const lesson = chapter.children?.find((l) => l.id === prev.lesson.id);
        if (!lesson) return { level: 1, chapter };
        return { level: 2, chapter, lesson };
      });

      // Lấy tiến độ rồi auto-open Bài đầu tiên CHƯA hoàn thành (docs/11 §7.1).
      const prog = await fetchProgress();
      autoOpenFirstLesson(items || [], prog?.first_incomplete_structure_id);
    } catch {
      setStructureError(true);
    } finally {
      setLoadingStructure(false);
    }
  };

  /**
   * Auto-open Bài đầu tiên chưa hoàn thành (theo thứ tự Chương→Bài). Nếu đã xong
   * hết (hoặc BE không trả) → mở Bài đầu tiên. Khóa rỗng → giữ empty-state.
   * Chỉ chạy 1 lần/khóa và CHỈ khi chưa có selection (không ghi đè người dùng).
   */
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
    if (flat.length === 0) return; // khóa rỗng → empty-state

    let target =
      firstIncompleteId != null
        ? flat.find((x) => x.lesson.id === firstIncompleteId)
        : undefined;
    if (!target) target = flat[0]; // đã xong hết / không có info → bài đầu

    setSelection((prev) => {
      if (prev) return prev; // không ghi đè lựa chọn đang có
      setExpanded((e) => new Set(e).add(target!.chapter.id.toString()));
      return { level: 2, chapter: target!.chapter, lesson: target!.lesson };
    });
  };

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectChapter = (chapter: LearningStructureType) => {
    setMode("");
    setPlayingContentId(null);
    setSelection({ level: 1, chapter });
    toggleExpand(chapter.id.toString());
  };

  const handleSelectLesson = (
    chapter: LearningStructureType,
    lesson: LearningStructureType,
  ) => {
    setMode("");
    setPlayingContentId(null);
    setSelection({ level: 2, chapter, lesson });
  };

  // Structure CRUD wiring (reuse AddNewStructure / EditStructureModal refs).
  const handleAddChapter = () => {
    addNewStructureRef.current?.showModal({ parentId: "", parentTitle: "" });
  };

  const handleAddLesson = (chapter: LearningStructureType) => {
    addNewStructureRef.current?.showModal({
      parentId: chapter.id.toString(),
      parentTitle: chapter.structure_name,
    });
    setExpanded((prev) => new Set(prev).add(chapter.id.toString()));
  };

  // Bật/tắt xuất bản 1 Chương/Bài (GV tự xuất bản — D-D). SV chỉ thấy node đã
  // công bố (BR-SG-07). PATCH learning_structures là partial-update (BE đảm bảo)
  // nên chỉ gửi `is_published`; sau khi PATCH xong mới fetch lại cây để đồng bộ
  // (KHÔNG optimistic — chờ server xác nhận rồi mới cập nhật UI).
  const handleToggleStructurePublish = async (node: LearningStructureType) => {
    if (!courseId) return;
    const next = !node.is_published;
    try {
      await updateStructureContent({
        course_id: courseId,
        structure_id: node.id,
        is_published: next,
      });
      await fetchStructure();
      toast.success(
        next
          ? t("soan_giang.publish.content_published")
          : t("soan_giang.publish.content_unpublished"),
      );
    } catch (error) {
      console.error("Error toggling structure publish:", error);
      toast.error(t("soan_giang.publish.toggle_failed"));
    }
  };

  const handleEditStructure = (node: LearningStructureType) => {
    editStructureRef.current?.showModal({
      structureId: node.id,
      structureName: node.structure_name,
    });
  };

  const handleDeleteClick = (node: LearningStructureType) => {
    setDeleteInfo({
      structureId: node.id,
      structureName: node.structure_name,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteInfo || !courseId) return;
    try {
      await deleteStructureContent(courseId, deleteInfo.structureId);
      toast.success(t("soan_giang.structure.delete_success"));
      setDeleteInfo(null);
      await fetchStructure();
    } catch (error) {
      console.error("Error deleting structure:", error);
      toast.error(t("soan_giang.structure.delete_failed"));
    }
  };

  const selectedLessonId = useMemo(
    () => (selection?.level === 2 ? selection.lesson.id : undefined),
    [selection],
  );

  // Mở modal upload tài liệu số cho Bài đang chọn (level 2). Chỉ còn tab upload
  // (không có tab "bài giảng tương tác" — H5P giờ thêm qua picker ở mục Bài tập).
  const openLessonMaterialModal = (initialTab: MaterialTab) => {
    if (selection?.level !== 2 || !courseId) return;
    setMaterialModal({
      scope: {
        level: "lesson",
        courseId,
        partId: selection.lesson.id,
        lessonId: selection.lesson.id,
        chapterId: selection.chapter.id,
      },
      initialTab,
      onUploaded: () => listContentRef.current?.refetchDocs(),
    });
  };

  // Mở modal thêm tài liệu cho TOÀN khóa học (không gắn Bài).
  const openCourseMaterialModal = () => {
    if (!courseId) return;
    setMaterialModal({
      scope: { level: "course", courseId },
      initialTab: "doc",
      onUploaded: () => courseDocListRef.current?.refetch(),
    });
  };

  if (!courseId) {
    return (
      <div className="dark:bg-dark-900 flex h-screen items-center justify-center bg-gray-50">
        <p className="dark:text-dark-300 text-sm text-gray-600">
          {t("soan_giang.errors.missing_course")}
        </p>
      </div>
    );
  }

  if (loadingStructure) {
    return (
      <div className="dark:bg-dark-900 flex h-screen flex-col items-center justify-center gap-3 bg-gray-50">
        <Spinner color="primary" />
        <span className="dark:text-dark-300 text-sm text-gray-600">
          {t("soan_giang.states.loading_structure")}
        </span>
      </div>
    );
  }

  if (structureError) {
    return (
      <div className="dark:bg-dark-900 flex h-screen flex-col items-center justify-center gap-3 bg-gray-50">
        <p className="dark:text-dark-300 text-sm text-gray-600">
          {t("soan_giang.errors.load_structure_failed")}
        </p>
        <UniButton variant="outline" onClick={fetchStructure}>
          {t("soan_giang.actions.retry")}
        </UniButton>
      </div>
    );
  }

  return (
    <div className="dark:bg-dark-900 flex h-screen bg-gray-50">
      {/* ===== Sidebar: 3-level structure tree ===== */}
      <div className="dark:border-dark-600 dark:bg-dark-800 flex h-full w-80 flex-col overflow-y-auto border-r border-gray-200 bg-white">
        <div className="px-4 pt-4">
          <BackButton className="mb-0" />
        </div>
        <div className="flex items-center justify-between p-4">
          <span className="font-bold text-gray-900 dark:text-white">
            {t("soan_giang.structure.toc")}
          </span>
          <UniButton
            variant="outline"
            onClick={handleAddChapter}
            icon={<PlusIcon className="h-4 w-4" />}
          >
            {t("soan_giang.structure.add_chapter")}
          </UniButton>
        </div>

        {/* Tiến độ tổng x/y bài (docs/11 §7.2). Chỉ hiện khi có Bài. */}
        {progress && progress.total > 0 && (
          <div className="dark:border-dark-600 border-b border-gray-100 px-4 pb-3">
            <div className="dark:text-dark-200 mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-600">
              <CheckCircleSolidIcon className="h-4 w-4 text-emerald-500" />
              <span>
                {t("soan_giang.progress.summary", {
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
              {t("soan_giang.structure.empty")}
            </p>
          )}

          {tree.map((chapter) => {
            const chapterIdStr = chapter.id.toString();
            const isExpanded = expanded.has(chapterIdStr);
            const isChapterActive =
              selection?.level === 1 && selection.chapter.id === chapter.id;

            return (
              <div key={chapter.id} className="select-none">
                {/* Chương (level 1) */}
                <div
                  className={`group flex cursor-pointer items-center gap-2 p-3 font-semibold transition-colors ${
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
                  {!chapter.is_published && (
                    <span className="dark:bg-dark-600 dark:text-dark-200 rounded bg-gray-200 px-1.5 py-0.5 text-[10px] text-gray-500">
                      {t("soan_giang.publish.badge_draft")}
                    </span>
                  )}
                  <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      title={t("soan_giang.structure.add_lesson")}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddLesson(chapter);
                      }}
                      className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title={
                        chapter.is_published
                          ? t("soan_giang.publish.unpublish_btn")
                          : t("soan_giang.publish.publish_btn")
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleStructurePublish(chapter);
                      }}
                      className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      {chapter.is_published ? (
                        <EyeIcon className="h-4 w-4" />
                      ) : (
                        <EyeSlashIcon className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      title={t("soan_giang.actions.edit")}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditStructure(chapter);
                      }}
                      className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title={t("soan_giang.actions.delete")}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(chapter);
                      }}
                      className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Bài học (level 2) */}
                {isExpanded && (
                  <div>
                    {(chapter.children?.length ?? 0) === 0 && (
                      <p className="dark:text-dark-300 px-10 py-3 text-xs text-gray-400">
                        {t("soan_giang.structure.empty_lessons")}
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
                          className={`group flex cursor-pointer items-center gap-2 py-3 pr-3 pl-10 text-sm transition-colors ${
                            isLessonActive
                              ? "bg-primary-50 dark:bg-dark-700 text-primary-600 dark:text-primary-400 border-primary-500 border-l-4"
                              : "dark:text-dark-100 dark:hover:bg-dark-700 text-gray-700 hover:bg-gray-50"
                          }`}
                          onClick={() => handleSelectLesson(chapter, lesson)}
                        >
                          {/* ✓ cho Bài đã hoàn thành (docs/11 §7.2). */}
                          {isLessonDone && (
                            <CheckCircleSolidIcon
                              className="h-4 w-4 shrink-0 text-emerald-500"
                              title={t("soan_giang.progress.completed_badge")}
                            />
                          )}
                          <span className="flex-1">
                            {lesson.structure_name}
                          </span>
                          {!lesson.is_published && (
                            <span className="dark:bg-dark-600 dark:text-dark-200 rounded bg-gray-200 px-1.5 py-0.5 text-[10px] text-gray-500">
                              {t("soan_giang.publish.badge_draft")}
                            </span>
                          )}
                          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              type="button"
                              title={
                                lesson.is_published
                                  ? t("soan_giang.publish.unpublish_btn")
                                  : t("soan_giang.publish.publish_btn")
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleStructurePublish(lesson);
                              }}
                              className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                            >
                              {lesson.is_published ? (
                                <EyeIcon className="h-4 w-4" />
                              ) : (
                                <EyeSlashIcon className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              title={t("soan_giang.actions.edit")}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditStructure(lesson);
                              }}
                              className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title={t("soan_giang.actions.delete")}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteClick(lesson);
                              }}
                              className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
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

      {/* ===== Right panel ===== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Khung nội dung tràn full bề ngang panel — bỏ padding ngoài. Các khối
            con tự thêm padding riêng khi cần (vd chương level-1, empty-state). */}
        <div className="flex-1 overflow-auto">
          {/* No selection yet → lời nhắc + Tài liệu khóa học (chung cả khóa) */}
          {!selection && (
            <div className="space-y-6 p-6">
              <div className="dark:bg-dark-800 dark:text-dark-300 rounded-lg bg-white p-8 text-center text-gray-500 shadow-sm">
                {t("soan_giang.content.select_lesson_prompt")}
              </div>
              <div className="dark:bg-dark-800 rounded-lg bg-white p-6 shadow-sm">
                <DocList
                  ref={courseDocListRef}
                  scope={{ level: "course", courseId }}
                  onAdd={openCourseMaterialModal}
                />
              </div>
            </div>
          )}

          {/* Chương selected (level 1) → cannot add content here */}
          {selection?.level === 1 && (
            <div className="p-6">
              <div className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                {selection.chapter.structure_name}
              </div>
              <div className="flex items-center gap-2">
                <UniButton variant="primary" disabled>
                  {t("soan_giang.content.add_h5p")}
                </UniButton>
                <span className="dark:text-dark-300 text-sm text-gray-500">
                  {t("soan_giang.content.select_lesson_hint")}
                </span>
              </div>
              <div className="dark:bg-dark-800 mt-4 rounded-lg bg-white p-6 shadow-sm">
                <p className="dark:text-dark-100 mb-3 text-sm font-medium text-gray-700">
                  {t("soan_giang.structure.lessons_in_chapter")}
                </p>
                {(selection.chapter.children?.length ?? 0) === 0 ? (
                  <p className="dark:text-dark-300 text-sm text-gray-400">
                    {t("soan_giang.structure.empty_lessons")}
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
            </div>
          )}

          {/* Bài học selected (level 2) → content list + add H5P.
              Nội dung tràn full bề ngang panel (bỏ card bao + p-5). Header
              breadcrumb dính sát mép trên, có padding ngang riêng. */}
          {selection?.level === 2 && (
            <div className="flex h-full flex-col">
              {/* Header: breadcrumb (nút "+ Thêm" nay nằm ở từng section) */}
              <div className="dark:border-dark-600 dark:bg-dark-800 flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-6 py-4">
                <nav className="dark:text-dark-300 text-sm text-gray-500">
                  <span>{selection.chapter.structure_name}</span>
                  <span className="mx-2">›</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selection.lesson.structure_name}
                  </span>
                </nav>

                {/* Nút "Đã hoàn thành bài học" đã CHUYỂN sang màn Học của SV
                    (`/learn/:sectionId`) — thuộc vai trò sinh viên (docs/11 §1,
                    US-TL-04). Màn soạn của GV không còn tự đánh dấu hoàn thành. */}
              </div>

              {/* Content area — full width, padding ngang nhẹ */}
              <div className="flex-1 px-6 py-4">
                {mode === "h5p_create" ? (
                  <CreateH5PComponent
                    key={selectedLibrary ?? "new"}
                    courseId={courseId}
                    mainLibrary={selectedLibrary}
                    filter={{
                      part_id: selectedLessonId
                        ? selectedLessonId.toString()
                        : undefined,
                    }}
                    onClose={() => {
                      setMode("");
                      setSelectedLibrary(undefined);
                    }}
                    onCreateNewContent={() => {
                      // Saved one bài giảng → close the editor and refresh the
                      // lesson's list. The per-section "+ Thêm" can then be
                      // clicked again to add the next, so a lesson holds MANY
                      // H5P contents.
                      listContentRef.current?.refetch();
                      setMode("");
                      setSelectedLibrary(undefined);
                    }}
                  />
                ) : playingContentId ? (
                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <UniButton
                        variant="outline"
                        icon={<ArrowLeftIcon className="h-4 w-4" />}
                        onClick={() => setPlayingContentId(null)}
                      >
                        {t("soan_giang.content.back_to_list")}
                      </UniButton>
                    </div>
                    <ViewH5PContentComponent contentId={playingContentId} />
                  </div>
                ) : (
                  <ListContent
                    ref={listContentRef}
                    courseId={courseId}
                    partId={selectedLessonId}
                    chapterId={selection.chapter.id}
                    onPlay={(id) => setPlayingContentId(id)}
                    onAddContent={() => {
                      // Bài tập mở picker H5P với TẤT CẢ loại (không lọc kind).
                      setMode("");
                      setPlayingContentId(null);
                      setPickerOpen(true);
                    }}
                    onAddDoc={() => openLessonMaterialModal("doc")}
                  />
                )}
              </div>
            </div>
          )}

          <ContentTypePicker
            open={pickerOpen}
            onClose={() => setPickerOpen(false)}
            onSelect={(library) => {
              setSelectedLibrary(library);
              setPickerOpen(false);
              setMode("h5p_create");
            }}
          />
        </div>
      </div>

      {/* Structure modals (reused) */}
      <AddNewStructure
        ref={addNewStructureRef}
        courseId={courseId}
        onSuccess={fetchStructure}
      />
      <EditStructureModal
        ref={editStructureRef}
        courseId={courseId}
        onSuccess={fetchStructure}
      />
      <ExitWarningModal
        open={!!deleteInfo}
        onClose={() => setDeleteInfo(null)}
        onConfirm={handleConfirmDelete}
        title={t("soan_giang.structure.delete_title")}
        message={t("soan_giang.structure.delete_message", {
          name: deleteInfo?.structureName ?? "",
        })}
        cancelText={t("soan_giang.actions.cancel")}
        confirmText={t("soan_giang.actions.delete")}
      />

      {/* Modal upload "Tài liệu số" — dùng chung cho phạm vi Bài và toàn khóa. */}
      {materialModal && (
        <AddMaterialModal
          open={!!materialModal}
          onClose={() => setMaterialModal(null)}
          initialTab={materialModal.initialTab}
          scope={materialModal.scope}
          onUploaded={materialModal.onUploaded}
        />
      )}
    </div>
  );
};

export default DetailCourse;
