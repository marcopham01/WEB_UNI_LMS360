import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PlusIcon, ClipboardDocumentListIcon } from "@heroicons/react/20/solid";

import { enrollmentApi, type Enrollment } from "@/apis/modules/enrollments";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";

import { Card, Table, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import EnrollModal from "./components/EnrollModal";

const sectionApi = createCrudApi("course_sections");

function extractList(res: any) {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  const items = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
  return Array.isArray(items) ? items : [];
}

interface EnrollmentsPageProps {
  /** Khi truyền vào (mode panel trong màn chi tiết lớp học phần), ẩn selector nội bộ. */
  sectionId?: number | string;
}

export function EnrollmentsPage({ sectionId: sectionIdProp }: EnrollmentsPageProps = {}) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const isEmbedded = sectionIdProp !== undefined && sectionIdProp !== null && sectionIdProp !== "";
  const [internalSectionId, setInternalSectionId] = useState<number | null>(null);
  const selectedSectionId = isEmbedded ? Number(sectionIdProp) : internalSectionId;
  const setSelectedSectionId = setInternalSectionId;
  const [search, setSearch] = useState("");
  const [openEnrollModal, setOpenEnrollModal] = useState(false);
  const [withdrawTarget, setWithdrawTarget] = useState<Enrollment | null>(null);

  const { data: sectionsRes, isLoading: loadingSections } = useQuery({
    queryKey: ["course_sections"],
    queryFn: () => sectionApi.list({ per_page: -1 }),
    enabled: !isEmbedded,
  });

  const sectionOptions = useMemo(() => {
    const list = extractList(sectionsRes);
    return list.map((s: any) => ({ value: String(s.id), label: `${s.code}` }));
  }, [sectionsRes]);

  const { data: enrollmentsRes, isLoading: loadingEnrollments } = useQuery({
    queryKey: ["enrollments", "section", selectedSectionId],
    queryFn: () => enrollmentApi.listBySectionId(selectedSectionId!),
    enabled: !!selectedSectionId,
  });

  const enrollments: Enrollment[] = useMemo(() => extractList(enrollmentsRes), [enrollmentsRes]);

  const enrollMutation = useMutation({
    mutationFn: (body: { student_id: number; course_section_id: number }) => enrollmentApi.enroll(body),
    onSuccess: () => {
      toast.success(t("academic_ops.enrollments.toast.enroll_success", "Đăng ký thành công"));
      qc.invalidateQueries({ queryKey: ["enrollments", "section", selectedSectionId] });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: number) => enrollmentApi.withdraw(id),
    onSuccess: () => {
      toast.success(t("academic_ops.enrollments.toast.withdraw_success", "Rút đăng ký thành công"));
      qc.invalidateQueries({ queryKey: ["enrollments", "section", selectedSectionId] });
      setWithdrawTarget(null);
    },
  });

  const filtered = enrollments.filter((e) =>
    String(e.student_id).includes(search),
  );

  const handleEnroll = async (body: { student_id: number; course_section_id: number }) => {
    await enrollMutation.mutateAsync(body);
    setOpenEnrollModal(false);
  };

  const body = (
    <>
        <div className="flex w-full flex-col gap-5">
          {/* Section selector + search — chỉ hiển thị khi standalone */}
          {!isEmbedded && (
            <div className="mb-6">
              <FilterBar
                filters={
                  loadingSections ? (
                    <span className="text-sm text-gray-400">{t("academic_ops.common.loading", "Đang tải...")}</span>
                  ) : (
                    <UniSelectForm
                      placeholder={t("academic_ops.enrollments.page.section_placeholder", "Chọn lớp...")}
                      options={sectionOptions}
                      value={selectedSectionId ? String(selectedSectionId) : ""}
                      onChange={(v) => setSelectedSectionId(Number(v))}
                      className="w-52 shrink-0"
                    />
                  )
                }
                searchValue={selectedSectionId ? search : undefined}
                onSearchChange={setSearch}
                searchPlaceholder={t("academic_ops.enrollments.page.search_placeholder", "Tìm theo mã SV...")}
              />
            </div>
          )}

          {selectedSectionId && (
            <>
              <div className="flex flex-wrap items-center gap-4">
                <UniButton
                  variant="orange"
                  icon={<PlusIcon className="size-4" />}
                  onClick={() => setOpenEnrollModal(true)}
                  className={isEmbedded ? "ml-auto" : ""}
                >
                  {t("academic_ops.enrollments.page.add_btn", "Đăng ký")}
                </UniButton>
              </div>

              {loadingEnrollments ? (
                <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />
              ) : filtered.length === 0 ? (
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
                            {t("academic_ops.enrollments.columns.student_id", "Mã SV")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.enrollments.columns.status", "Trạng thái")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.enrollments.columns.created_at", "Ngày đăng ký")}
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                            {t("academic_ops.common.actions", "Thao tác")}
                          </Th>
                        </Tr>
                      </THead>
                      <TBody>
                        {filtered.map((enr, idx) => (
                          <Tr
                            key={enr.id}
                            className="dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50"
                          >
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-900">{idx + 1}</Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm font-medium text-gray-900">
                              {enr.student_id}
                            </Td>
                            <Td className="px-4 py-3 text-sm">
                              <span
                                className={
                                  enr.status === "active" || enr.status === "enrolled"
                                    ? "text-green-600"
                                    : "text-gray-500"
                                }
                              >
                                {enr.status}
                              </span>
                            </Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                              {enr.created_at ? new Date(enr.created_at).toLocaleDateString("vi-VN") : "-"}
                            </Td>
                            <Td className="px-4 py-3 text-sm">
                              <button
                                onClick={() => setWithdrawTarget(enr)}
                                className="text-red-600 underline hover:text-red-800 text-xs"
                              >
                                {t("academic_ops.enrollments.actions.withdraw", "Rút đăng ký")}
                              </button>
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

        {/* Enroll modal */}
        <EnrollModal
          open={openEnrollModal}
          sectionId={selectedSectionId ?? 0}
          onClose={() => setOpenEnrollModal(false)}
          onSubmit={handleEnroll}
          isPending={enrollMutation.isPending}
        />

        {/* Withdraw confirm */}
        <ConfirmModal
          show={!!withdrawTarget}
          onClose={() => setWithdrawTarget(null)}
          onOk={async () => {
            if (withdrawTarget) await withdrawMutation.mutateAsync(withdrawTarget.id);
          }}
          confirmLoading={withdrawMutation.isPending}
          state={withdrawMutation.isError ? "error" : withdrawMutation.isSuccess ? "success" : "pending"}
          messages={{
            pending: {
              title: t("academic_ops.enrollments.withdraw.title", "Rút đăng ký"),
              description: t("academic_ops.enrollments.withdraw.desc", "Xác nhận rút đăng ký của sinh viên này?"),
              actionText: t("academic_ops.enrollments.withdraw.confirm", "Rút"),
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
          icon={ClipboardDocumentListIcon}
          title={t("academic_ops.enrollments.page.title", "Đăng ký học phần")}
          subtitle={t("academic_ops.enrollments.page.subtitle", "Quản lý sinh viên đăng ký lớp học phần")}
        />
        {body}
      </div>
    </div>
  );
}

export default EnrollmentsPage;
