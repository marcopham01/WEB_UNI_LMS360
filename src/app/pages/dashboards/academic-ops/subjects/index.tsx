import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { subjectsApi, UniSubject } from "@/apis/modules/uni_subjects";
import { normalizeString } from "@/utils/stringUtils";
import { useCrudResource } from "@/hooks/useCrudResource";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { UniButton } from "@/components/shared/UniButton";
import PlusIcon from "@/assets/icons/PlusIcon";
import ProgramIcon from "@/assets/icons/ProgramIcon";
import SubjectsDatatable from "./subjects-datatable";
import SubjectModal from "./segment/SubjectModal";

const buildStatusOptions = (t: ReturnType<typeof useTranslation>["t"]) => [
  { value: "all", label: t("academic_ops.common.filter_all", "Tất cả"), disabled: false },
  { value: "active", label: t("academic_ops.common.status_active", "Hoạt động"), disabled: false },
  { value: "inactive", label: t("academic_ops.common.status_inactive", "Ngừng"), disabled: false },
];

export function SubjectsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { items, isLoading, createMutation, updateMutation, removeMutation } =
    useCrudResource<UniSubject>(subjectsApi, { page: 1, per_page: 50 });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<UniSubject | null>(null);

  const filtered = items.filter((item) => {
    const norm = normalizeString(searchTerm);
    const matchSearch =
      normalizeString(item.name ?? "").includes(norm) ||
      normalizeString(item.code ?? "").includes(norm) ||
      normalizeString(item.english_name ?? "").includes(norm);
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleEdit = (item: UniSubject) => {
    setSelectedItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (item: UniSubject): Promise<boolean> => {
    try {
      await removeMutation.mutateAsync(item.id);
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteMultiple = async (items: UniSubject[]): Promise<boolean> => {
    try {
      await Promise.all(items.map((i) => removeMutation.mutateAsync(i.id)));
      return true;
    } catch {
      return false;
    }
  };

  const handleModalSubmit = async (values: Partial<UniSubject>) => {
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
          icon={ProgramIcon}
          title={t("academic_ops.subjects.page_title", "Học phần")}
          subtitle={t("academic_ops.subjects.page_subtitle", {
            count: filtered.length,
            defaultValue: "Tổng {{count}} học phần",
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
            searchPlaceholder={t("academic_ops.subjects.search_placeholder", "Tìm theo mã, tên học phần...")}
          />

          {filtered.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <ProgramIcon className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                <p className="text-gray-500">
                  {t("academic_ops.subjects.empty", "Chưa có học phần nào")}
                </p>
              </div>
            </div>
          ) : (
            <SubjectsDatatable
              data={filtered}
              toolbar={
                <TableToolbar
                  meta={t("academic_ops.subjects.count", {
                    count: filtered.length,
                    defaultValue: "{{count}} học phần",
                  })}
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
              onView={(item) => navigate(`/academic-ops/subjects/${item.id}`)}
              onDelete={handleDelete}
              onDeleteMultiple={handleDeleteMultiple}
            />
          )}
        </div>

        <SubjectModal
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

export default SubjectsPage;
