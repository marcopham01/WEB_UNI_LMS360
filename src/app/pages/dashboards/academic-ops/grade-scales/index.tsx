import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";

import { GradeScale, gradeScalesApi } from "@/apis/modules/grade_scales";
import { normalizeString } from "@/utils/stringUtils";
import GradeScalesDatatable from "./grade-scales-datatable";
import GradeScaleModal from "./components/GradeScaleModal";
import ConvertScorePanel from "./components/ConvertScorePanel";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniButton } from "@/components/shared/UniButton";
import { Button } from "@/components/ui";
import PlusIcon from "@/assets/icons/PlusIcon";

// -----------------------------------------------------------------------

export function GradeScalesPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedItem, setSelectedItem] = useState<GradeScale | null>(null);

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["grade_scales"],
    queryFn: () => gradeScalesApi.list({ per_page: -1 }),
  });

  const items: GradeScale[] = response?.data?.items ?? response?.data ?? [];

  const filtered = items.filter((gs) =>
    normalizeString(gs.letter ?? "").includes(normalizeString(searchTerm)),
  );

  const deleteMutation = useMutation({
    mutationFn: (id: number) => gradeScalesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["grade_scales"] }),
  });

  const handleEdit = (item: GradeScale) => {
    setSelectedItem(item);
    setModalMode("edit");
    setOpenModal(true);
  };

  const handleAdd = () => {
    setSelectedItem(null);
    setModalMode("add");
    setOpenModal(true);
  };

  const handleDelete = async (item: GradeScale): Promise<boolean> => {
    try {
      await deleteMutation.mutateAsync(item.id);
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteMultiple = async (items: GradeScale[]): Promise<boolean> => {
    try {
      await Promise.all(items.map((i) => gradeScalesApi.remove(i.id)));
      await queryClient.invalidateQueries({ queryKey: ["grade_scales"] });
      return true;
    } catch {
      return false;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600" />
          <p>{t("academic_ops.common.loading", "Dang tai du lieu...")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("academic_ops.common.load_error", "Co loi xay ra khi tai du lieu")}
          </p>
          <Button color="info" onClick={() => refetch()}>
            {t("academic_ops.common.retry", "Thu lai")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={AdjustmentsHorizontalIcon}
          title={t("academic_ops.grade_scales.title", "Quản lý thang điểm")}
          subtitle={t("academic_ops.grade_scales.subtitle", "Cấu hình thang điểm và quy đổi chữ cái", {
            count: filtered.length,
          })}
        />

        <div className="flex w-full flex-col gap-5">
          {/* Convert panel — separated calculator section (own Card) */}
          <ConvertScorePanel />

          <div className="dark:border-dark-600 border-t border-gray-200" />

          {/* Filters */}
          <FilterBar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder={t("academic_ops.grade_scales.search_placeholder", "Tìm kiếm theo xếp loại...")}
          />

          {/* Table */}
          <GradeScalesDatatable
            data={filtered}
            toolbar={
              <TableToolbar
                actions={
                  <UniButton
                    variant="orange"
                    icon={<PlusIcon className="size-4" />}
                    onClick={handleAdd}
                  >
                    {t("academic_ops.grade_scales.buttons.add_new", "Thêm thang điểm")}
                  </UniButton>
                }
              />
            }
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDeleteMultiple={handleDeleteMultiple}
          />
        </div>

        <GradeScaleModal
          open={openModal}
          onClose={() => setOpenModal(false)}
          item={selectedItem}
          mode={modalMode}
        />
      </div>
    </div>
  );
}

export default GradeScalesPage;
