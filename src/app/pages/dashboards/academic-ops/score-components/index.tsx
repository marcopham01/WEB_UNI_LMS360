import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PlusIcon, ChartBarIcon } from "@heroicons/react/20/solid";

import { scoreComponentApi, type ScoreComponent } from "@/apis/modules/score_components";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { FilterBar } from "@/components/shared/FilterBar";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { Card, Table, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import ScoreComponentFormModal from "./components/ScoreComponentFormModal";

const sectionApi = createCrudApi("course_sections");

function extractList(res: any) {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  const items = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
  return Array.isArray(items) ? items : [];
}

interface ScoreComponentsPageProps {
  /** Khi truyền vào (mode panel trong màn chi tiết lớp học phần), ẩn selector nội bộ. */
  sectionId?: number | string;
}

export function ScoreComponentsPage({ sectionId: sectionIdProp }: ScoreComponentsPageProps = {}) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const isEmbedded = sectionIdProp !== undefined && sectionIdProp !== null && sectionIdProp !== "";
  const [internalSectionId, setInternalSectionId] = useState<number | null>(null);
  const selectedSectionId = isEmbedded ? Number(sectionIdProp) : internalSectionId;
  const setSelectedSectionId = setInternalSectionId;
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState<ScoreComponent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScoreComponent | null>(null);

  const { data: sectionsRes, isLoading: loadingSections } = useQuery({
    queryKey: ["course_sections"],
    queryFn: () => sectionApi.list({ per_page: -1 }),
    enabled: !isEmbedded,
  });

  const sectionOptions = useMemo(() => {
    const list = extractList(sectionsRes);
    return list.map((s: any) => ({ value: String(s.id), label: s.code }));
  }, [sectionsRes]);

  const { data: componentsRes, isLoading: loadingComponents } = useQuery({
    queryKey: ["score_components", selectedSectionId],
    queryFn: () => scoreComponentApi.listBySectionId(selectedSectionId!),
    enabled: !!selectedSectionId,
  });

  const components: ScoreComponent[] = useMemo(() => extractList(componentsRes), [componentsRes]);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["score_components", selectedSectionId] });

  const createMutation = useMutation({
    mutationFn: (body: Partial<ScoreComponent>) => scoreComponentApi.createForSection(selectedSectionId!, body),
    onSuccess: () => {
      toast.success(t("academic_ops.common.create_success", "Tạo thành công"));
      invalidate();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: number; body: Partial<ScoreComponent> }) =>
      scoreComponentApi.update(id, body),
    onSuccess: () => {
      toast.success(t("academic_ops.common.update_success", "Cập nhật thành công"));
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => scoreComponentApi.remove(id),
    onSuccess: () => {
      toast.success(t("academic_ops.common.delete_success", "Xóa thành công"));
      invalidate();
      setDeleteTarget(null);
    },
  });

  const handleSubmit = async (data: Partial<ScoreComponent>) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, body: data });
    } else {
      await createMutation.mutateAsync(data);
    }
    setEditing(null);
    setOpenModal(false);
  };

  const openEdit = (item: ScoreComponent) => {
    setEditing(item);
    setOpenModal(true);
  };

  const openAdd = () => {
    setEditing(null);
    setOpenModal(true);
  };

  const body = (
    <>
        <div className="flex w-full flex-col gap-5">
          {/* Section selector — chỉ hiển thị khi standalone */}
          {!isEmbedded && (
            <FilterBar
              filters={
                loadingSections ? (
                  <span className="text-sm text-gray-400">{t("academic_ops.common.loading", "Đang tải...")}</span>
                ) : (
                  <UniSelectForm
                    placeholder={t("academic_ops.score_components.page.section_placeholder", "Chọn lớp học phần...")}
                    options={sectionOptions}
                    value={selectedSectionId ? String(selectedSectionId) : ""}
                    onChange={(v) => setSelectedSectionId(Number(v))}
                    className="w-72 shrink-0"
                  />
                )
              }
            />
          )}

          {selectedSectionId && (
            <>
              <div className={`flex items-center gap-4 ${isEmbedded ? "justify-end" : ""}`}>
                <UniButton
                  variant="orange"
                  icon={<PlusIcon className="size-4" />}
                  onClick={openAdd}
                  disabled={!selectedSectionId}
                  className={isEmbedded ? "ml-auto" : ""}
                >
                  {t("academic_ops.score_components.page.add_btn", "Thêm đầu điểm")}
                </UniButton>
              </div>

              {loadingComponents ? (
                <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />
              ) : components.length === 0 ? (
                <EmptyState text={t("academic_ops.common.no_data", "Không có dữ liệu")} />
              ) : (
                <Card className="dark:border-dark-600 dark:bg-dark-800 rounded-lg border border-gray-200 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <Table hoverable className="w-full text-left">
                      <THead>
                        <Tr>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            #
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.score_components.columns.code", "Mã")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.score_components.columns.name", "Tên đầu điểm")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.score_components.columns.weight", "Trọng số (%)")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.score_components.columns.max_score", "Điểm tối đa")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.score_components.columns.floor_score", "Điểm sàn")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.score_components.columns.is_final", "Thi kết thúc")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.common.actions", "Thao tác")}
                          </Th>
                        </Tr>
                      </THead>
                      <TBody>
                        {components.map((comp, idx) => (
                          <Tr
                            key={comp.id}
                            className="dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50"
                          >
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-900">{idx + 1}</Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm font-medium text-gray-900">
                              {comp.code}
                            </Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-900">{comp.name}</Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                              {comp.weight}%
                            </Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                              {comp.max_score}
                            </Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                              {comp.floor_score ?? "-"}
                            </Td>
                            <Td className="px-4 py-3 text-sm">
                              {comp.is_final ? (
                                <span className="text-green-600">
                                  {t("academic_ops.common.yes", "Có")}
                                </span>
                              ) : (
                                <span className="text-gray-400">
                                  {t("academic_ops.common.no", "Không")}
                                </span>
                              )}
                            </Td>
                            <Td className="px-4 py-3 text-sm">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => openEdit(comp)}
                                  className="text-sky-600 underline hover:text-sky-800 text-xs"
                                >
                                  {t("academic_ops.common.edit", "Sửa")}
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(comp)}
                                  className="text-red-600 underline hover:text-red-800 text-xs"
                                >
                                  {t("academic_ops.common.delete", "Xóa")}
                                </button>
                              </div>
                            </Td>
                          </Tr>
                        ))}
                      </TBody>
                    </Table>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>

        <ScoreComponentFormModal
          open={openModal}
          onClose={() => {
            setOpenModal(false);
            setEditing(null);
          }}
          item={editing}
          onSubmit={handleSubmit}
          isPending={createMutation.isPending || updateMutation.isPending}
        />

        <ConfirmModal
          show={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onOk={async () => {
            if (deleteTarget) await deleteMutation.mutateAsync(deleteTarget.id);
          }}
          confirmLoading={deleteMutation.isPending}
          state={deleteMutation.isError ? "error" : deleteMutation.isSuccess ? "success" : "pending"}
          messages={{
            pending: {
              title: t("academic_ops.score_components.delete.title", "Xóa đầu điểm"),
              description: t("academic_ops.score_components.delete.desc", "Xác nhận xóa đầu điểm này?"),
              actionText: t("academic_ops.common.delete", "Xóa"),
            },
            success: { title: t("academic_ops.common.done", "Hoàn thành"), description: "", actionText: "" },
            error: { title: t("academic_ops.common.failed", "Thất bại"), description: "", actionText: "" },
            cancelText: t("academic_ops.common.cancel", "Hủy"),
          }}
        />
    </>
  );

  if (isEmbedded) return body;

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={ChartBarIcon}
          title={t("academic_ops.score_components.page.title", "Đầu điểm lớp học phần")}
          subtitle={t("academic_ops.score_components.page.subtitle", "Cấu hình thành phần điểm cho từng lớp học phần")}
        />
        {body}
      </div>
    </div>
  );
}

export default ScoreComponentsPage;
