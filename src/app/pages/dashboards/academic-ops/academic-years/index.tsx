import { useState } from "react";
import { useTranslation } from "react-i18next";

import { academicYearsApi, AcademicYear } from "@/apis/modules/academic_years";
import { normalizeString } from "@/utils/stringUtils";
import { useCrudResource } from "@/hooks/useCrudResource";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { UniButton } from "@/components/shared/UniButton";
import PlusIcon from "@/assets/icons/PlusIcon";
import BookIcon from "@/assets/icons/BookIcon";
import AcademicYearsDatatable from "./academic-years-datatable";
import AcademicYearModal from "./segment/AcademicYearModal";

const buildStatusOptions = (t: ReturnType<typeof useTranslation>["t"]) => [
  { value: "all", label: t("academic_ops.common.filter_all", "Tất cả"), disabled: false },
  { value: "active", label: t("academic_ops.common.status_active", "Hoạt động"), disabled: false },
  { value: "inactive", label: t("academic_ops.common.status_inactive", "Ngừng"), disabled: false },
];

export function AcademicYearsPage() {
  const { t } = useTranslation();

  const { items, isLoading, createMutation, updateMutation, removeMutation } =
    useCrudResource<AcademicYear>(academicYearsApi, { page: 1, per_page: 50 });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<AcademicYear | null>(null);

  const filtered = items.filter((item) => {
    const norm = normalizeString(searchTerm);
    const matchSearch =
      normalizeString(item.name ?? "").includes(norm) ||
      normalizeString(item.code ?? "").includes(norm);
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleEdit = (item: AcademicYear) => {
    setSelectedItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (item: AcademicYear): Promise<boolean> => {
    try {
      await removeMutation.mutateAsync(item.id);
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteMultiple = async (items: AcademicYear[]): Promise<boolean> => {
    try {
      await Promise.all(items.map((i) => removeMutation.mutateAsync(i.id)));
      return true;
    } catch {
      return false;
    }
  };

  const handleModalSubmit = async (values: Partial<AcademicYear>) => {
    if (selectedItem) {
      await updateMutation.mutateAsync({ id: selectedItem.id, body: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setModalOpen(false);
    setSelectedItem(null);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedItem(null);
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600" />
          <p>{t("academic_ops.common.loading", "Đang tải...")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={BookIcon}
          title={t("academic_ops.academic_years.page_title", "Niên khóa")}
          subtitle={t("academic_ops.academic_years.page_subtitle", {
            count: filtered.length,
            defaultValue: "Tổng {{count}} niên khóa",
          })}
        />

        <div className="flex w-full flex-col gap-5">
          <FilterBar
            filters={
              <UniSelect
                placeholder={t("academic_ops.common.filter_status", "Trạng thái")}
                options={buildStatusOptions(t)}
                className="w-full min-w-[200px] sm:w-48"
                value={statusFilter}
                onChange={(v) => setStatusFilter(v as string)}
              />
            }
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder={t("academic_ops.academic_years.search_placeholder", "Tìm theo mã, tên...")}
          />

          {filtered.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <BookIcon className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                <p className="text-gray-500">
                  {t("academic_ops.academic_years.empty", "Chưa có niên khóa nào")}
                </p>
              </div>
            </div>
          ) : (
            <AcademicYearsDatatable
              data={filtered}
              toolbar={
                <TableToolbar
                  actions={
                    <UniButton
                      variant="orange"
                      icon={<PlusIcon className="size-4" />}
                      onClick={() => { setSelectedItem(null); setModalOpen(true); }}
                    >
                      {t("academic_ops.common.add_new", "Thêm mới")}
                    </UniButton>
                  }
                />
              }
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDeleteMultiple={handleDeleteMultiple}
            />
          )}
        </div>

        <AcademicYearModal
          open={modalOpen}
          onClose={handleModalClose}
          item={selectedItem}
          onSubmit={handleModalSubmit}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      </div>
    </div>
  );
}

export default AcademicYearsPage;
