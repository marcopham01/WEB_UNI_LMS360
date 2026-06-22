import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AcademicCapIcon } from "@heroicons/react/24/outline";

import { EligibleStudent, graduationApi } from "@/apis/modules/graduation";
import { normalizeString } from "@/utils/stringUtils";
import GraduationDetailModal from "./components/GraduationDetailModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { UniButton } from "@/components/shared/UniButton";
import { Card, Table, THead, TBody, Tr, Th, Td, Button } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import clsx from "clsx";

// -----------------------------------------------------------------------

function ReviewStatusBadge({
  is_reviewed,
  is_confirmed,
}: {
  is_reviewed: boolean;
  is_confirmed: boolean;
}) {
  const { t } = useTranslation();

  if (is_confirmed) {
    return (
      <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
        {t("academic_ops.graduation.status.confirmed", "Da xac nhan")}
      </span>
    );
  }
  if (is_reviewed) {
    return (
      <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
        {t("academic_ops.graduation.status.reviewed", "Da xet duyet")}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
      {t("academic_ops.graduation.status.pending", "Cho xet duyet")}
    </span>
  );
}

// -----------------------------------------------------------------------

export function GraduationPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<EligibleStudent | null>(null);
  const [openModal, setOpenModal] = useState(false);

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["graduation_eligible"],
    queryFn: () => graduationApi.listEligible(),
  });

  const students: EligibleStudent[] = response?.data?.items ?? response?.data ?? [];

  const filtered = useMemo(() => {
    if (!searchTerm) return students;
    const norm = normalizeString(searchTerm);
    return students.filter(
      (s) =>
        normalizeString(s.student_name ?? "").includes(norm) ||
        normalizeString(s.student_code ?? "").includes(norm) ||
        normalizeString(s.faculty_name ?? "").includes(norm) ||
        normalizeString(s.major_name ?? "").includes(norm),
    );
  }, [students, searchTerm]);

  const handleOpenDetail = (student: EligibleStudent) => {
    setSelectedStudent(student);
    setOpenModal(true);
  };

  const columns = [
    t("academic_ops.graduation.columns.stt", "STT"),
    t("academic_ops.graduation.columns.student_code", "MSSV"),
    t("academic_ops.graduation.columns.student_name", "Ho ten"),
    t("academic_ops.graduation.columns.faculty", "Khoa"),
    t("academic_ops.graduation.columns.major", "Nganh"),
    t("academic_ops.graduation.columns.gpa", "GPA"),
    t("academic_ops.graduation.columns.credits", "TC"),
    t("academic_ops.graduation.columns.status", "Trang thai"),
    t("academic_ops.graduation.columns.action", "Hanh dong"),
  ];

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

  const pendingCount = students.filter((s) => !s.is_reviewed && !s.is_confirmed).length;
  const reviewedCount = students.filter((s) => s.is_reviewed && !s.is_confirmed).length;
  const confirmedCount = students.filter((s) => s.is_confirmed).length;

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={AcademicCapIcon}
          title={t("academic_ops.graduation.title", "Xét tốt nghiệp")}
          subtitle={t("academic_ops.graduation.subtitle", "{{count}} sinh viên đủ điều kiện xét tốt nghiệp", {
            count: students.length,
          })}
        />

        <div className="flex w-full flex-col gap-5">
          {/* Summary */}
          {students.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: t("academic_ops.graduation.status.pending", "Cho xet"), value: pendingCount, color: "text-yellow-600" },
                { label: t("academic_ops.graduation.status.reviewed", "Da xet"), value: reviewedCount, color: "text-blue-600" },
                { label: t("academic_ops.graduation.status.confirmed", "Da xac nhan"), value: confirmedCount, color: "text-green-600" },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  className="dark:bg-dark-800 dark:border-dark-600 rounded-lg border border-gray-200 bg-white p-4 text-center shadow-sm"
                >
                  <p className="dark:text-dark-300 text-sm text-gray-500">{label}</p>
                  <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Search */}
          <div className="mb-6">
            <FilterBar
              searchValue={searchTerm}
              onSearchChange={setSearchTerm}
              searchPlaceholder={t("academic_ops.graduation.search_placeholder", "Tim kiem theo ten, MSSV, khoa, nganh...")}
            />
          </div>

          {/* Table */}
          <Card className="dark:border-dark-600 dark:bg-dark-800 border border-gray-200 shadow-sm">
            <div className="overflow-x-auto">
              <Table hoverable className="w-full text-left">
                <THead>
                  <Tr>
                    {columns.map((col) => (
                      <Th
                        key={col}
                        className="text-gray-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium"
                      >
                        {col}
                      </Th>
                    ))}
                  </Tr>
                </THead>
                <TBody>
                  {filtered.length === 0 ? (
                    <Tr>
                      <Td
                        colSpan={columns.length}
                        className="dark:text-dark-300 px-4 py-12 text-center text-sm text-gray-500"
                      >
                        <EmptyState
                          icon={AcademicCapIcon}
                          title={
                            students.length === 0
                              ? t("academic_ops.graduation.empty_title", "Chưa có sinh viên đủ điều kiện")
                              : t("academic_ops.graduation.empty_search_title", "Không tìm thấy kết quả")
                          }
                          text={
                            students.length === 0
                              ? t(
                                  "academic_ops.graduation.no_eligible",
                                  "Không có sinh viên đủ điều kiện xét tốt nghiệp",
                                )
                              : t(
                                  "academic_ops.graduation.empty_search_text",
                                  "Thử thay đổi từ khóa tìm kiếm để xem kết quả khác",
                                )
                          }
                        />
                      </Td>
                    </Tr>
                  ) : (
                    filtered.map((student, idx) => (
                      <Tr
                        key={student.student_id}
                        className={clsx(
                          "dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50",
                        )}
                      >
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm">{idx + 1}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm font-mono">{student.student_code}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm font-medium">{student.student_name}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm">{student.faculty_name}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm">{student.major_name}</Td>
                        <Td className="px-4 py-3 text-center text-sm font-bold text-green-600 dark:text-green-400">
                          {student.cumulative_gpa?.toFixed(2)}
                        </Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm">{student.total_credits_earned}</Td>
                        <Td className="px-4 py-3 text-center">
                          <ReviewStatusBadge
                            is_reviewed={student.is_reviewed}
                            is_confirmed={student.is_confirmed}
                          />
                        </Td>
                        <Td className="px-4 py-3 text-center">
                          <UniButton
                            variant="primary"
                            onClick={() => handleOpenDetail(student)}
                            className="px-3 py-1 text-xs"
                          >
                            {student.is_confirmed
                              ? t("academic_ops.graduation.buttons.view", "Xem")
                              : student.is_reviewed
                                ? t("academic_ops.graduation.buttons.confirm_short", "Xac nhan")
                                : t("academic_ops.graduation.buttons.review_short", "Xet duyet")}
                          </UniButton>
                        </Td>
                      </Tr>
                    ))
                  )}
                </TBody>
              </Table>
            </div>
          </Card>
        </div>

        <GraduationDetailModal
          open={openModal}
          onClose={() => setOpenModal(false)}
          student={selectedStudent}
        />
      </div>
    </div>
  );
}

export default GraduationPage;
