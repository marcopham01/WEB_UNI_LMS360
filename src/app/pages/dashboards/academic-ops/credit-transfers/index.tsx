import { useState } from "react";
import { useTranslation } from "react-i18next";
import { UserGroupIcon } from "@heroicons/react/24/outline";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { Button } from "@/components/ui";
import PlusIcon from "@/assets/icons/PlusIcon";
import { creditTransfersApi } from "@/apis/modules/credit_transfers";
import { subjectsApi } from "@/apis/modules/uni_subjects";
import StudentApi from "@/apis/modules/students";
import type { Student } from "@/apis/modules/students";
import AddCreditTransferModal from "./components/AddCreditTransferModal";
import CreditTransfersTable from "./components/CreditTransfersTable";

export function CreditTransfersPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [selectedStudentId, setSelectedStudentId] = useState<number | "">("");
  const [studentSearch, setStudentSearch] = useState("");
  const [openAddModal, setOpenAddModal] = useState(false);

  const { data: studentsRes, isLoading: loadingStudents } = useQuery({
    queryKey: ["students_selector", studentSearch],
    queryFn: () =>
      StudentApi.getStudents({
        page_id: 1,
        per_page: -1,
        name: studentSearch,
      }),
    staleTime: 2 * 60 * 1000,
  });

  const students: Student[] = studentsRes?.items ?? [];

  const {
    data: transfersRes,
    isLoading: loadingTransfers,
    error: transfersError,
    refetch: refetchTransfers,
  } = useQuery({
    queryKey: ["credit_transfers", selectedStudentId],
    queryFn: () => creditTransfersApi.list(selectedStudentId as number),
    enabled: !!selectedStudentId,
  });

  const { data: subjectsRes } = useQuery({
    queryKey: ["uni_subjects"],
    queryFn: () => subjectsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  const transfers = (transfersRes as any)?.data?.items ?? [];
  const subjects = (subjectsRes as any)?.data?.items ?? [];

  const handleDelete = async (id: number): Promise<boolean> => {
    try {
      await creditTransfersApi.remove(id);
      await queryClient.invalidateQueries({
        queryKey: ["credit_transfers", selectedStudentId],
      });
      return true;
    } catch {
      return false;
    }
  };

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title={t("academic_ops.credit_transfers.page.title", "Công nhận tín chỉ")}
          subtitle={
            selectedStudent
              ? t("academic_ops.credit_transfers.page.subtitle_student", "Sinh viên: {{name}}", {
                  name: selectedStudent.fullname,
                })
              : t(
                  "academic_ops.credit_transfers.page.subtitle",
                  "Chọn sinh viên để xem danh sách công nhận tín chỉ",
                )
          }
        />

        <div className="flex w-full flex-col gap-5">
          {/* Student selector */}
          <div className="mb-6">
            <FilterBar
              filters={
                <UniSelectForm
                  placeholder={
                    loadingStudents
                      ? t("academic_ops.common.loading", "Đang tải...")
                      : t(
                          "academic_ops.credit_transfers.page.student_placeholder",
                          "-- Chọn sinh viên --",
                        )
                  }
                  options={students.map((s) => ({
                    value: s.id.toString(),
                    label: `${s.code} - ${s.fullname}`,
                  }))}
                  value={selectedStudentId ? selectedStudentId.toString() : ""}
                  onChange={(v) => setSelectedStudentId(Number(v))}
                  className="w-80 shrink-0"
                />
              }
              searchValue={studentSearch}
              onSearchChange={setStudentSearch}
              searchPlaceholder={t(
                "academic_ops.credit_transfers.page.search_student",
                "Tìm sinh viên theo tên...",
              )}
            />
          </div>

          {/* Table */}
          {!selectedStudentId && (
            <EmptyState
              icon={UserGroupIcon}
              title={t("academic_ops.credit_transfers.page.select_student", "Chọn sinh viên")}
              text={t(
                "academic_ops.credit_transfers.page.no_student_selected",
                "Vui lòng chọn sinh viên để hiển thị dữ liệu",
              )}
            />
          )}

          {selectedStudentId && loadingTransfers && (
            <div className="flex h-40 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-red-600" />
            </div>
          )}

          {selectedStudentId && transfersError && (
            <div className="flex h-40 items-center justify-center">
              <div className="text-center">
                <p className="mb-3 text-sm text-red-600">
                  {t("academic_ops.common.load_error", "Không thể tải dữ liệu")}
                </p>
                <Button color="info" onClick={() => refetchTransfers()}>
                  {t("academic_ops.common.retry", "Thử lại")}
                </Button>
              </div>
            </div>
          )}

          {selectedStudentId && !loadingTransfers && !transfersError && (
            <CreditTransfersTable
              data={transfers}
              toolbar={
                <TableToolbar
                  actions={
                    <UniButton
                      variant="orange"
                      icon={<PlusIcon className="size-4" />}
                      onClick={() => setOpenAddModal(true)}
                    >
                      {t("academic_ops.credit_transfers.page.btn_add", "Thêm công nhận")}
                    </UniButton>
                  }
                />
              }
              onDelete={handleDelete}
            />
          )}
        </div>

        {openAddModal && selectedStudentId && (
          <AddCreditTransferModal
            open={openAddModal}
            onClose={() => setOpenAddModal(false)}
            studentId={selectedStudentId as number}
            subjects={subjects}
          />
        )}
      </div>
    </div>
  );
}

export default CreditTransfersPage;
