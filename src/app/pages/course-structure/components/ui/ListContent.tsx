import React, {
  forwardRef,
  Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  ArrowsUpDownIcon,
  ClipboardDocumentCheckIcon,
  EyeIcon,
  EyeSlashIcon,
  PlayCircleIcon,
  PlayIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  attachClosestEdge,
  extractClosestEdge,
  type Edge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import useContent from "../../hooks/useContent";
import DocList, { DocListRef } from "../docs/DocList";
import { Card, Spinner } from "@/components/ui";
import { UniButton } from "@/components/shared/UniButton";
import ExitWarningModal from "@/components/shared/modal/ExitWarningModal";

/**
 * Bản ghi 1 bài giảng H5P (metadata) trả về từ GET /gd/v3/h5p/contents.
 * `id` là khóa chính metadata (= h5p_content_id cho PATCH/DELETE). `content_id`
 * là id nội dung gốc trên máy chủ H5P (để xóa nội dung gốc / mở editor).
 */
type H5pContentItem = {
  id?: number | string;
  content_id?: string;
  h5p_content_id?: string;
  title?: string;
  name?: string;
  stt?: number;
  is_published?: boolean;
  part_id?: number | string | null;
  main_library?: string;
  mainLibrary?: string;
};

type Props = {
  courseId: string;
  partId?: number | string;
  /** chapter_id của Bài đang chọn (để gắn tài liệu đúng cấu trúc). */
  chapterId?: number;
  onPlay: (contentId: string) => void;
  /**
   * Thêm nội dung H5P (bài giảng tương tác / bài tập / video…). Mở picker H5P
   * với TẤT CẢ loại (không lọc theory/exercise nữa). Gắn vào mục "Bài tập".
   */
  onAddContent?: () => void;
  /** Mở thẳng tab "Tải tài liệu số" cho khu 📎 Tài liệu của Bài. */
  onAddDoc?: () => void;
};

export type ListContentRef = {
  refetch: () => void;
  /** Refetch riêng khu 📎 Tài liệu (sau khi upload tài liệu số). */
  refetchDocs: () => void;
};

/** Lấy id metadata (h5p_content_id) của bản ghi để PATCH/DELETE. */
const getMetaId = (c: H5pContentItem): string =>
  String(c.id ?? c.h5p_content_id ?? c.content_id ?? "");

/** Lấy id nội dung gốc trên máy chủ H5P (để play / edit / xóa nội dung gốc). */
const getH5pContentId = (c: H5pContentItem): string =>
  String(c.content_id ?? c.h5p_content_id ?? c.id ?? "");

const ListContent = (
  { courseId, partId, chapterId, onPlay, onAddContent, onAddDoc }: Props,
  ref: Ref<ListContentRef>,
) => {
  const { t } = useTranslation();
  const [contents, setContents] = useState<H5pContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<H5pContentItem | null>(null);
  const docListRef = useRef<DocListRef>(null);

  const { getContentCourse, updateContentCourse, deleteContentCourse } =
    useContent();

  useImperativeHandle(ref, () => ({
    refetch: fetchContents,
    refetchDocs: () => docListRef.current?.refetch(),
  }));

  useEffect(() => {
    fetchContents();
    // Refetch whenever the selected course or lesson (part) changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, partId]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const data = (await getContentCourse(courseId, partId)) as
        | H5pContentItem[]
        | undefined;
      // Defensive client-side scoping: if the server returns unfiltered data,
      // keep only content attached to the selected lesson (part).
      const filtered =
        partId === undefined || partId === ""
          ? data || []
          : (data || []).filter(
              (content) =>
                content.part_id === undefined ||
                content.part_id === null ||
                String(content.part_id) === String(partId),
            );
      // Sắp theo stt tăng dần để giữ thứ tự đã lưu (BR-SG-05).
      const sorted = [...filtered].sort((a, b) => (a.stt ?? 0) - (b.stt ?? 0));
      setContents(sorted);
    } catch (error) {
      console.error("Error fetching contents:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Đổi thứ tự sau khi kéo-thả: tính lại stt tăng dần (1..n) và PATCH những item
   * có stt thay đổi (BR-SG-05). Cập nhật UI lạc quan trước, rollback nếu lỗi.
   */
  const handleReorder = async (fromId: string, toId: string, edge: Edge) => {
    if (fromId === toId) return;
    const current = contents;
    const fromIndex = current.findIndex((c) => getMetaId(c) === fromId);
    let toIndex = current.findIndex((c) => getMetaId(c) === toId);
    if (fromIndex === -1 || toIndex === -1) return;

    const next = [...current];
    const [moved] = next.splice(fromIndex, 1);
    // Sau khi gỡ phần tử kéo, index đích có thể lệch 1.
    if (fromIndex < toIndex) toIndex -= 1;
    const insertAt = edge === "bottom" ? toIndex + 1 : toIndex;
    next.splice(insertAt, 0, moved);

    // Gán stt mới (1-based) và lọc những item thực sự đổi để PATCH.
    const changed: { item: H5pContentItem; stt: number }[] = [];
    next.forEach((item, idx) => {
      const stt = idx + 1;
      if (item.stt !== stt) changed.push({ item, stt });
    });
    if (changed.length === 0) return;

    setContents(next.map((item, idx) => ({ ...item, stt: idx + 1 })));
    try {
      await Promise.all(
        changed.map(({ item, stt }) =>
          updateContentCourse({ h5p_content_id: getMetaId(item), stt }),
        ),
      );
      toast.success(t("soan_giang.content.reorder_success"));
    } catch (error) {
      console.error("Error reordering contents:", error);
      toast.error(t("soan_giang.content.reorder_failed"));
      // Một số PATCH có thể ĐÃ thành công trên server trước khi có item fail →
      // rollback UI về `current` sẽ lệch với trạng thái thật. Resync từ server
      // (nguồn sự thật) thay vì khôi phục snapshot cũ.
      void fetchContents();
    }
  };

  // Bật/tắt trạng thái xuất bản 1 bài giảng (Nháp ↔ Công bố) — B4 / D-D.
  const handleTogglePublish = async (content: H5pContentItem) => {
    const metaId = getMetaId(content);
    const next = !content.is_published;
    setBusyId(metaId);
    try {
      await updateContentCourse({
        h5p_content_id: metaId,
        is_published: next,
      });
      setContents((prev) =>
        prev.map((c) =>
          getMetaId(c) === metaId ? { ...c, is_published: next } : c,
        ),
      );
      toast.success(
        next
          ? t("soan_giang.publish.content_published")
          : t("soan_giang.publish.content_unpublished"),
      );
    } catch (error) {
      console.error("Error toggling publish:", error);
      toast.error(t("soan_giang.publish.toggle_failed"));
    } finally {
      setBusyId(null);
    }
  };

  // Xóa bài giảng 2 bước + xác nhận (BR-SG-06).
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const metaId = getMetaId(deleteTarget);
    setBusyId(metaId);
    try {
      const { h5pDeleteFailed } = await deleteContentCourse({
        h5pContentId: metaId,
        contentId: getH5pContentId(deleteTarget),
      });
      setContents((prev) => prev.filter((c) => getMetaId(c) !== metaId));
      if (h5pDeleteFailed) {
        toast.warning(t("soan_giang.content.delete_h5p_warning"));
      } else {
        toast.success(t("soan_giang.content.delete_success"));
      }
    } catch (error) {
      console.error("Error deleting content:", error);
      toast.error(t("soan_giang.content.delete_failed"));
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 p-12">
        <Spinner color="primary" />
        <span className="dark:text-dark-300 text-sm text-gray-500">
          {t("soan_giang.states.loading_player")}
        </span>
      </div>
    );
  }

  const numericPartId =
    partId === undefined || partId === "" ? undefined : Number(partId);

  return (
    <div className="space-y-6">
      {/* 📝 Bài tập & Đánh giá — gộp TOÀN BỘ nội dung H5P (kể cả loại trước đây
          phân "theory": Video/Trình chiếu/Accordion…). */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-400">
            <ClipboardDocumentCheckIcon className="h-5 w-5" />
            <span>
              {t("soan_giang.content.section_exercise")} ({contents.length})
            </span>
          </div>
          {onAddContent && (
            <UniButton
              variant="outline"
              icon={<PlusIcon className="h-4 w-4" />}
              onClick={onAddContent}
            >
              {t("soan_giang.content.add_to_section")}
            </UniButton>
          )}
        </div>

        {contents.length === 0 ? (
          <p className="dark:border-dark-600 dark:bg-dark-800 dark:text-dark-300 rounded-lg border border-dashed border-gray-200 bg-white px-4 py-6 text-center text-sm text-gray-400">
            {t("soan_giang.content.empty_section")}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {contents.map((content) => (
              <ContentCard
                key={getMetaId(content)}
                content={content}
                busy={busyId === getMetaId(content)}
                onPlay={onPlay}
                onTogglePublish={handleTogglePublish}
                onDelete={(c) => setDeleteTarget(c)}
                onReorder={handleReorder}
              />
            ))}
          </div>
        )}
      </section>

      {/* 📎 Tài liệu số gắn với Bài đang chọn */}
      {numericPartId !== undefined && (
        <DocList
          ref={docListRef}
          scope={{
            level: "lesson",
            courseId,
            partId: numericPartId,
            lessonId: numericPartId,
            chapterId,
          }}
          onAdd={() => onAddDoc?.()}
        />
      )}

      {/* Xác nhận xóa bài giảng (BR-SG-06). */}
      <ExitWarningModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={t("soan_giang.content.delete_title")}
        message={t("soan_giang.content.delete_message", {
          name:
            deleteTarget?.title ??
            deleteTarget?.name ??
            t("soan_giang.content.untitled"),
        })}
        cancelText={t("soan_giang.actions.cancel")}
        confirmText={t("soan_giang.actions.delete")}
      />
    </div>
  );
};

// ===== CARD (draggable + drop target) =====

type ContentCardProps = {
  content: H5pContentItem;
  busy: boolean;
  onPlay: (contentId: string) => void;
  onTogglePublish: (content: H5pContentItem) => void;
  onDelete: (content: H5pContentItem) => void;
  onReorder: (fromId: string, toId: string, edge: Edge) => void;
};

const ContentCard: React.FC<ContentCardProps> = ({
  content,
  busy,
  onPlay,
  onTogglePublish,
  onDelete,
  onReorder,
}) => {
  const { t } = useTranslation();
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [closestEdge, setClosestEdge] = useState<Edge | null>(null);

  const metaId = getMetaId(content);
  const h5pContentId = getH5pContentId(content);
  const title =
    content.title || content.name || t("soan_giang.content.untitled");
  const published = !!content.is_published;

  // Đăng ký kéo (draggable) + thả (drop target) qua Atlaskit Pragmatic DnD.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    return combine(
      draggable({
        element: el,
        getInitialData: () => ({ contentMetaId: metaId }),
        onDragStart: () => setDragging(true),
        onDrop: () => setDragging(false),
      }),
      dropTargetForElements({
        element: el,
        canDrop: ({ source }) => source.data.contentMetaId !== metaId,
        getData: ({ input }) =>
          attachClosestEdge(
            { contentMetaId: metaId },
            { element: el, input, allowedEdges: ["top", "bottom"] },
          ),
        onDrag: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
        onDragLeave: () => setClosestEdge(null),
        onDrop: ({ self, source }) => {
          setClosestEdge(null);
          const fromId = source.data.contentMetaId;
          const edge = extractClosestEdge(self.data);
          if (typeof fromId === "string" && edge) {
            onReorder(fromId, metaId, edge);
          }
        },
      }),
    );
  }, [metaId, onReorder]);

  return (
    <div className="relative">
      {/* Chỉ báo vị trí thả (trên/dưới). */}
      {closestEdge === "top" && (
        <div className="bg-primary-500 absolute -top-1 right-0 left-0 z-10 h-0.5 rounded-full" />
      )}
      {closestEdge === "bottom" && (
        <div className="bg-primary-500 absolute right-0 -bottom-1 left-0 z-10 h-0.5 rounded-full" />
      )}
      <Card
        ref={cardRef}
        skin="bordered"
        className={`flex flex-col gap-3 p-4 transition-shadow hover:shadow-md ${
          dragging ? "opacity-50" : ""
        }`}
      >
        <div className="flex items-start gap-3">
          {/* Tay cầm kéo-thả (BR-SG-05). */}
          <span
            className="mt-0.5 shrink-0 cursor-grab text-gray-400 active:cursor-grabbing dark:text-gray-500"
            title={t("soan_giang.content.drag_hint")}
          >
            <ArrowsUpDownIcon className="h-5 w-5" />
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
            <PlayCircleIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
            {/* Badge trạng thái Nháp / Đã công bố (B4). */}
            <span
              className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                published
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : "dark:bg-dark-600 dark:text-dark-200 bg-gray-100 text-gray-600"
              }`}
            >
              {published
                ? t("soan_giang.publish.badge_published")
                : t("soan_giang.publish.badge_draft")}
            </span>
          </div>
        </div>

        <div className="dark:border-dark-600 mt-auto flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
          <UniButton
            variant="primary"
            className="flex-1"
            icon={<PlayIcon className="h-4 w-4" />}
            onClick={() => h5pContentId && onPlay(h5pContentId)}
          >
            {t("soan_giang.content.play")}
          </UniButton>
          <UniButton
            variant={published ? "outline" : "green"}
            disabled={busy}
            icon={
              published ? (
                <EyeSlashIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )
            }
            onClick={() => onTogglePublish(content)}
          >
            {published
              ? t("soan_giang.publish.unpublish_btn")
              : t("soan_giang.publish.publish_btn")}
          </UniButton>
          <UniButton
            variant="red"
            disabled={busy}
            icon={<TrashIcon className="h-4 w-4" />}
            onClick={() => onDelete(content)}
          >
            {t("soan_giang.actions.delete")}
          </UniButton>
        </div>
      </Card>
    </div>
  );
};

export default forwardRef(ListContent);
