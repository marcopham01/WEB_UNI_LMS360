import React, { useState, useRef, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  BookOpenIcon,
  XMarkIcon,
  CheckIcon,
  EyeIcon,
  PencilIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

import { H5PEditorUI, H5PPlayerUI } from "@lumieducation/h5p-react";

import { Card, Spinner } from "@/components/ui";
import { UniButton } from "@/components/shared/UniButton";
import "./ContentListEntryComponent.css";

// ===== TYPE DEFINITIONS =====

interface IContentListEntry {
  contentId: string;
  mainLibrary: string;
  title: string;
  originalNewKey?: string;
}

interface IContentService {
  getEdit: (contentId: string, library?: string) => Promise<any>;
  getPlay: (
    contentId: string,
    contextId?: string,
    asUserId?: string,
    readOnlyState?: boolean,
  ) => Promise<any>;
  save: (contentId: string, data: any) => Promise<any>;
}

interface ContentListEntryComponentProps {
  contentService: IContentService;
  data: IContentListEntry;
  onDelete: (content: IContentListEntry) => void;
  onDiscard: (content: IContentListEntry) => void;
  onSaved: (data: IContentListEntry) => void;
  generateDownloadLink: (contentId: string) => string;
}

interface ComponentState {
  editing: boolean;
  loading: boolean;
  playing: boolean;
  saved: boolean;
  /** Lỗi tải editor/player (máy chủ H5P không phản hồi). */
  loadError: boolean;
  /** Lỗi khi lưu nội dung lên máy chủ H5P. */
  saveError: boolean;
  saveErrorMessage: string;
  saving: boolean;
}

// ===== MAIN COMPONENT =====

/**
 * Bề mặt soạn / xem trước cho MỘT bài giảng H5P.
 * - GV mới tạo: mở editor full-width (Lưu / Hủy).
 * - Bài đã có: Xem trước (player read-only) / Chỉnh sửa / Tải xuống / Xoá.
 * Giữ nguyên transport H5P (ContentService + H5PEditorUI/H5PPlayerUI refs).
 */
const ContentListEntryComponent: React.FC<ContentListEntryComponentProps> = ({
  contentService,
  data,
  onDelete,
  onDiscard,
  onSaved,
  generateDownloadLink,
}) => {
  const { t } = useTranslation();

  const [state, setState] = useState<ComponentState>({
    editing: data.contentId === "new",
    playing: false,
    saving: false,
    saved: false,
    loading: true,
    loadError: false,
    saveError: false,
    saveErrorMessage: "",
  });

  // refs để gọi save() / điều khiển H5P trực tiếp
  const h5pPlayer = useRef<H5PPlayerUI>(null);
  const h5pEditor = useRef<H5PEditorUI>(null);
  // Khung bao editor — dùng để truy cập iframe Hub khi auto-chọn loại (§ effect bên dưới).
  const editorWrapRef = useRef<HTMLDivElement>(null);

  const isNew = useCallback(() => data.contentId === "new", [data.contentId]);

  /**
   * Tự động "lái" H5P Hub để mở THẲNG vào loại bài giảng đã chọn ở picker,
   * bỏ bước người dùng phải chọn loại lại lần nữa trong Hub.
   *
   * Vì sao phải lái DOM Hub: lumi `H5PEditorUI` khởi tạo
   * `new H5PEditor.Editor(undefined,…)` cho nội dung MỚI nên luôn hiện Hub
   * (bỏ qua model.library); H5P core không expose API `selectLibrary` công khai.
   * Giải pháp thuần FE tốt nhất: sau khi Hub tải xong, mô phỏng thao tác người
   * dùng — click đúng loại (mỗi loại có `<li id="h5p-<machinename>">`) rồi click
   * nút "Sử dụng" (`.h5p-hub-use-button`). iframe editor cùng origin (proxy
   * `/h5p`) nên truy cập `contentDocument` được.
   *
   * Best-effort + FALLBACK: nếu không tìm thấy phần tử / hết thời gian thử,
   * dừng lặng lẽ và để Hub cho người dùng tự chọn — KHÔNG phá luồng.
   */
  useEffect(() => {
    if (!state.editing || !isNew()) return;
    const machineName = data.mainLibrary;
    if (!machineName) return;

    // "H5P.TrueFalse" → "h5p-truefalse" (id ổn định, không phụ thuộc nhãn đa ngữ).
    const targetId =
      "h5p-" +
      machineName
        .replace(/^H5P\./i, "")
        .replace(/[^A-Za-z0-9]/g, "")
        .toLowerCase();

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let typeClicked = false;
    const maxAttempts = 30; // ~12s ở nhịp 350ms

    const tick = () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const iframe = editorWrapRef.current?.querySelector("iframe") as
          | HTMLIFrameElement
          | null
          | undefined;
        const idoc = iframe?.contentDocument;
        if (idoc) {
          if (!typeClicked) {
            const li = idoc.getElementById(targetId);
            if (li) {
              li.click(); // chọn loại → hiện nút "Sử dụng"
              typeClicked = true;
            }
          } else {
            const useBtn = idoc.querySelector(
              ".h5p-hub-use-button",
            ) as HTMLButtonElement | null;
            if (useBtn && !useBtn.disabled) {
              useBtn.click(); // mở form editor đúng loại → xong
              return;
            }
          }
        }
      } catch {
        // iframe chưa sẵn sàng → thử lại ở nhịp sau (fallback nếu hết lượt).
      }
      if (attempts < maxAttempts) {
        timer = setTimeout(tick, 350);
      }
    };

    timer = setTimeout(tick, 500);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.editing, data.mainLibrary, data.contentId]);

  // ===== EVENT HANDLERS =====

  const play = useCallback(() => {
    setState((prev) => ({
      ...prev,
      editing: false,
      playing: true,
      loading: true,
      loadError: false,
    }));
  }, []);

  const edit = useCallback(() => {
    setState((prev) => ({
      ...prev,
      editing: true,
      playing: false,
      loading: true,
      loadError: false,
    }));
  }, []);

  const close = useCallback(() => {
    setState((prev) => ({ ...prev, editing: false, playing: false }));
  }, []);

  const onPlayerInitialized = useCallback(() => {
    setState((prev) => ({ ...prev, loading: false }));
  }, []);

  const onEditorLoaded = useCallback(() => {
    setState((prev) => ({ ...prev, loading: false, loadError: false }));
  }, []);

  const onSaveError = useCallback((errorMessage: string) => {
    setState((prev) => ({
      ...prev,
      saving: false,
      saved: false,
      saveError: true,
      saveErrorMessage: errorMessage ?? "",
    }));
  }, []);

  /**
   * Bọc callback nạp nội dung của H5P: nếu máy chủ H5P từ chối (timeout/5xx),
   * bật trạng thái lỗi tiếng Việt + nút "Thử lại". Vẫn ném lỗi tiếp cho H5P UI
   * để giữ nguyên transport hiện có (không đổi ContentService).
   */
  const loadEditContent = useCallback(
    async (contentId: string) => {
      try {
        // Nội dung MỚI: truyền mainLibrary đã chọn ở picker để editor mở THẲNG
        // vào loại đó (bỏ qua H5P Hub). Nội dung đã có: KHÔNG truyền library —
        // server tự suy ra theo content.
        const library = isNew() ? data.mainLibrary : undefined;
        return await contentService.getEdit(contentId, library);
      } catch (error) {
        setState((prev) => ({ ...prev, loading: false, loadError: true }));
        throw error;
      }
    },
    [contentService, isNew, data.mainLibrary],
  );

  const loadPlayContent = useCallback(
    async (
      contentId: string,
      contextId?: string,
      asUserId?: string,
      readOnlyState?: boolean,
    ) => {
      try {
        return await contentService.getPlay(
          contentId,
          contextId,
          asUserId,
          readOnlyState,
        );
      } catch (error) {
        setState((prev) => ({ ...prev, loading: false, loadError: true }));
        throw error;
      }
    },
    [contentService],
  );

  const onEditorSaved = useCallback(() => {
    setState((prev) => ({ ...prev, saving: false, saved: true }));
    setTimeout(() => {
      setState((prev) => ({ ...prev, saved: false }));
    }, 3000);
  }, []);

  const save = useCallback(async () => {
    setState((prev) => ({ ...prev, saving: true, saveError: false }));
    try {
      const returnData = await h5pEditor.current?.save();
      if (returnData) {
        await onSaved({
          contentId: returnData.contentId,
          mainLibrary: returnData.metadata.mainLibrary,
          title: returnData.metadata.title,
          originalNewKey: data.originalNewKey,
        });
      }
    } catch {
      // Lỗi được bắt qua sự kiện onSaveError; không cần xử lý thêm ở đây.
    }
  }, [data.originalNewKey, onSaved]);

  /** Thử tải lại editor/player sau khi máy chủ H5P lỗi. */
  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, loadError: false, loading: true }));
  }, []);

  // ===== RENDER =====

  return (
    <Card className="mb-4 overflow-hidden">
      {/* Thanh tiêu đề + hành động */}
      <div className="dark:border-dark-500 dark:bg-dark-700 flex flex-col gap-3 border-b border-gray-200 bg-gray-50 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <h5 className="truncate text-lg font-semibold text-gray-900 dark:text-white">
            {data.title}
          </h5>
          <div className="mt-1 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <BookOpenIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{data.mainLibrary}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Đang soạn */}
          {state.editing && (
            <>
              <UniButton
                variant="primary"
                disabled={state.saving || state.loading || state.loadError}
                onClick={save}
                icon={
                  state.saving ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <CheckIcon className="h-4 w-4" />
                  )
                }
              >
                {t("soan_giang.actions.save")}
              </UniButton>

              <UniButton
                variant="ghost"
                onClick={() => (isNew() ? onDiscard(data) : close())}
                icon={<XMarkIcon className="h-4 w-4" />}
              >
                {t("soan_giang.actions.cancel")}
              </UniButton>
            </>
          )}

          {/* Đang xem trước */}
          {state.playing && (
            <UniButton
              variant="ghost"
              onClick={close}
              icon={<XMarkIcon className="h-4 w-4" />}
            >
              {t("soan_giang.actions.close_preview")}
            </UniButton>
          )}

          {/* Bài đã lưu (không ở chế độ soạn/xem) */}
          {!isNew() && !state.editing && !state.playing && (
            <>
              <UniButton
                variant="green"
                onClick={play}
                icon={<EyeIcon className="h-4 w-4" />}
              >
                {t("soan_giang.actions.preview")}
              </UniButton>
              <UniButton
                variant="outline"
                onClick={edit}
                icon={<PencilIcon className="h-4 w-4" />}
              >
                {t("soan_giang.actions.edit")}
              </UniButton>
              <UniButton
                variant="navy"
                onClick={() =>
                  window.open(generateDownloadLink(data.contentId), "_blank")
                }
                icon={<ArrowDownTrayIcon className="h-4 w-4" />}
              >
                {t("soan_giang.actions.download")}
              </UniButton>
              <UniButton
                variant="red"
                onClick={() => onDelete(data)}
                icon={<TrashIcon className="h-4 w-4" />}
              >
                {t("soan_giang.actions.delete")}
              </UniButton>
            </>
          )}
        </div>
      </div>

      {/* Banner lỗi máy chủ H5P */}
      {state.loadError && (
        <div className="m-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex items-start gap-2 text-red-700 dark:text-red-300">
            <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <span className="text-sm">
              {t("soan_giang.errors.server_unreachable")}
            </span>
          </div>
          <UniButton
            variant="red"
            onClick={retry}
            icon={<ArrowPathIcon className="h-4 w-4" />}
          >
            {t("soan_giang.actions.retry")}
          </UniButton>
        </div>
      )}

      {/* Lỗi khi lưu */}
      {state.saveError && (
        <div className="m-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            {t("soan_giang.errors.save_failed")}
            {state.saveErrorMessage ? ` (${state.saveErrorMessage})` : ""}
          </span>
        </div>
      )}

      {/* Trình soạn thảo H5P — full-width */}
      {state.editing && !state.loadError && (
        <div className="relative min-h-[420px] w-full p-4">
          {/* Với nội dung MỚI, lumi H5PEditorUI luôn khởi tạo Hub chọn loại
              (`new H5PEditor.Editor(undefined,…)`, bỏ qua model.library). Effect
              auto-chọn ở trên sẽ tự "lái" Hub vào đúng loại đã chọn ở picker
              (best-effort + fallback). Vì Hub/onLoaded chỉ bắn SAU khi chọn loại
              + form tải xong, KHÔNG che bằng overlay (tránh kẹt loading mãi khi
              auto-select chưa hoàn tất). Chỉ hiện overlay khi mở lại bài đã có. */}
          {/* Overlay nằm TRÊN khung giấy sáng → giữ nền trắng (không dark) để
              tương phản đúng với bề mặt tài liệu sáng bên dưới. */}
          {state.loading && !isNew() && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/80">
              <Spinner color="primary" />
              <span className="text-sm text-gray-600">
                {t("soan_giang.states.loading_editor")}
              </span>
            </div>
          )}
          {/* "Khung giấy" SÁNG cố ý quanh editor H5P (iframe CSS sáng cố định):
              giữ nền trắng kể cả ở dark mode — KHÔNG thêm `dark:`. Thanh tiêu
              đề/nút bao ngoài vẫn theo dark như cũ. */}
          <div
            ref={editorWrapRef}
            className="rounded-lg bg-white text-gray-900"
          >
            <H5PEditorUI
              ref={h5pEditor}
              contentId={data.contentId}
              loadContentCallback={loadEditContent}
              saveContentCallback={contentService.save}
              onSaved={onEditorSaved}
              onLoaded={onEditorLoaded}
              onSaveError={onSaveError}
            />
          </div>
        </div>
      )}

      {/* Trình phát H5P (xem trước, read-only) */}
      {state.playing && !state.loadError && (
        <div className="relative min-h-[320px] w-full p-4">
          {/* Overlay nằm TRÊN khung giấy sáng → giữ nền trắng (không dark). */}
          {state.loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/80">
              <Spinner color="primary" />
              <span className="text-sm text-gray-600">
                {t("soan_giang.states.loading_player")}
              </span>
            </div>
          )}
          {/* "Khung giấy" SÁNG cố ý quanh player H5P — giữ trắng kể cả dark mode. */}
          <div className="rounded-lg bg-white text-gray-900">
            <H5PPlayerUI
              ref={h5pPlayer}
              contentId={data.contentId}
              readOnlyState
              loadContentCallback={loadPlayContent}
              onInitialized={onPlayerInitialized}
            />
          </div>
        </div>
      )}
    </Card>
  );
};

export default ContentListEntryComponent;
