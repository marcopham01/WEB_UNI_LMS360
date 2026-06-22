import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { MagnifyingGlassIcon, StarIcon } from "@heroicons/react/24/outline";

import {
  CONTENT_TYPE_CATALOGUE,
  ContentKind,
  ContentTypeDef,
  GROUP_ORDER,
  groupCatalogue,
  resolveContentKind,
} from "./catalogue";
import { UniModal } from "@/components/shared";

export interface ContentTypePickerProps {
  /** Hiển thị modal picker hay không. */
  open: boolean;
  /** Đóng modal (bấm Hủy / nền / nút X). */
  onClose: () => void;
  /**
   * Người dùng đã chọn 1 loại bài giảng.
   * Trả về machine-name H5P (mainLibrary), ví dụ "H5P.InteractiveVideo".
   * Caller dùng giá trị này để mở H5PEditorUI và suy ra info.type
   * qua config.checkNumUIInteractive(mainLibrary).
   */
  onSelect: (library: string) => void;
  /**
   * (Tùy chọn) Danh sách machine-name library KHẢ DỤNG trên H5P server.
   * Nếu cung cấp, các loại không có trong danh sách sẽ bị vô hiệu hóa
   * kèm tooltip "Chưa cài trên máy chủ" (spec §8 R1). Nếu bỏ trống → bật tất cả.
   */
  availableLibraries?: string[];
  /**
   * (Tùy chọn) Chỉ hiển thị các loại thuộc nhóm mục đích này:
   *  - "theory"   → tài liệu / video / slide (Lý thuyết)
   *  - "exercise" → quiz / game (Bài tập & Đánh giá)
   * Suy ra qua resolveContentKind(catalogue). Bỏ trống → hiện tất cả.
   * Tiêu đề dialog cũng đổi theo filter.
   */
  kindFilter?: ContentKind;
}

/**
 * Picker tiếng Việt để chọn loại bài giảng H5P trước khi mở editor.
 * Thay cho việc hard-code mainLibrary="H5P.InteractiveVideo".
 *
 * Lưu ý: hub native của H5P editor vẫn cho đổi loại bất kỳ; picker này là
 * điểm vào thân thiện tiếng Việt. mainLibrary đã chọn được truyền tiếp để
 * nhãn metadata + info.type lưu đúng.
 */
const ContentTypePicker = ({
  open,
  onClose,
  onSelect,
  availableLibraries,
  kindFilter,
}: ContentTypePickerProps) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");

  const grouped = useMemo(() => groupCatalogue(), []);

  // Tiêu đề dialog đổi theo nhóm mục đích đang lọc.
  const titleText = kindFilter
    ? kindFilter === "exercise"
      ? t("soan_giang.picker.title_exercise")
      : t("soan_giang.picker.title_theory")
    : t("soan_giang.picker.title");

  // Khi có kindFilter: chỉ giữ loại có kind khớp (theo catalogue).
  const matchesKind = (def: ContentTypeDef) =>
    !kindFilter || resolveContentKind(def) === kindFilter;

  // Loại "Sắp có": chưa cài trên máy chủ nội dung (suy ra ở catalogue qua
  // AVAILABLE_LIBRARIES). Vẫn hiện trong picker + tìm kiếm được, nhưng disable.
  const isComingSoonDef = (def: ContentTypeDef) => def.comingSoon === true;

  const isAvailable = (def: ContentTypeDef) =>
    !isComingSoonDef(def) &&
    (!availableLibraries || availableLibraries.includes(def.library));

  const normalizedSearch = search.trim().toLowerCase();

  const matches = (def: ContentTypeDef) => {
    if (!matchesKind(def)) return false;
    if (!normalizedSearch) return true;
    const label = t(`soan_giang.types.${def.i18nKey}.label`).toLowerCase();
    const desc = t(`soan_giang.types.${def.i18nKey}.desc`).toLowerCase();
    return (
      label.includes(normalizedSearch) ||
      desc.includes(normalizedSearch) ||
      def.library.toLowerCase().includes(normalizedSearch)
    );
  };

  const handlePick = (def: ContentTypeDef) => {
    if (!isAvailable(def)) return;
    onSelect(def.library);
  };

  const hasAnyMatch = CONTENT_TYPE_CATALOGUE.some(matches);

  return (
    <UniModal open={open} onClose={onClose} titleText={titleText} size="xl">
      <div className="flex flex-col gap-4">
        {/* Ô tìm kiếm */}
        <div className="relative">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("soan_giang.picker.search_placeholder")}
            className="dark:bg-dark-700 dark:border-dark-500 focus:border-primary-500 focus:ring-primary-500 w-full rounded-lg border border-gray-300 py-2.5 pr-3 pl-10 text-sm focus:ring-1 focus:outline-none dark:text-white"
          />
        </div>

        <div className="max-h-[60vh] overflow-y-auto pr-1">
          {!hasAnyMatch && (
            <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("soan_giang.picker.no_result")}
            </p>
          )}

          {GROUP_ORDER.map((groupId) => {
            const items = grouped[groupId].filter(matches);
            if (items.length === 0) return null;
            return (
              <section key={groupId} className="mb-6 last:mb-0">
                <h4 className="mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
                  {t(`soan_giang.groups.${groupId}`)}
                  <span className="ml-2 text-xs font-normal text-gray-400 normal-case">
                    {groupId === "quiz" || groupId === "game"
                      ? `(${t("soan_giang.content.kind_exercise")})`
                      : `(${t("soan_giang.content.kind_theory")})`}
                  </span>
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((def) => {
                    const available = isAvailable(def);
                    const comingSoon = isComingSoonDef(def);
                    const Icon = def.icon;
                    return (
                      <button
                        key={def.library}
                        type="button"
                        disabled={!available}
                        aria-disabled={!available}
                        title={
                          available
                            ? undefined
                            : comingSoon
                              ? t("soan_giang.content_picker.coming_soon_hint")
                              : t("soan_giang.picker.not_installed")
                        }
                        onClick={() => handlePick(def)}
                        className={[
                          "group flex items-start gap-3 rounded-xl border p-3 text-left transition-all",
                          available
                            ? "dark:border-dark-500 dark:bg-dark-700 hover:border-primary-500 dark:hover:border-primary-500 cursor-pointer border-gray-200 bg-white hover:shadow-md"
                            : "dark:border-dark-600 dark:bg-dark-800 cursor-not-allowed border-gray-100 bg-gray-50 opacity-60",
                        ].join(" ")}
                      >
                        <span className="dark:bg-dark-600 bg-primary-50 text-primary-600 dark:text-primary-400 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                          <Icon className="h-6 w-6" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                              {t(`soan_giang.types.${def.i18nKey}.label`)}
                            </span>
                            {def.headline && (
                              <StarIcon className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                            )}
                            {comingSoon && (
                              <span className="ml-auto shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                                {t("soan_giang.content_picker.coming_soon")}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-gray-500 dark:text-gray-400">
                            {t(`soan_giang.types.${def.i18nKey}.desc`)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </UniModal>
  );
};

export default ContentTypePicker;
