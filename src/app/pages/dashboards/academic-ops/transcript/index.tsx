import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { DocumentChartBarIcon, AcademicCapIcon } from "@heroicons/react/24/outline";

import { transcriptApi, TermGpa } from "@/apis/modules/transcripts";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Card, Table, THead, TBody, Tr, Th, Td } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";

const studentsApi = createCrudApi("students");

// -----------------------------------------------------------------------

function TermGpaTable({ term }: { term: TermGpa }) {
  const { t } = useTranslation();

  return (
    <div className="mb-6">
      <div className="dark:bg-dark-700 dark:border-dark-600 mb-2 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-pink-50 px-4 py-2">
        <h3 className="text-primary-600 dark:text-dark-100 font-semibold">
          {term.semester_name}
        </h3>
        <div className="flex gap-6 text-sm">
          <span className="dark:text-dark-300 text-gray-600">
            {t("academic_ops.transcript.term_gpa", "GPA ky:")}{" "}
            <span className="font-bold text-gray-900 dark:text-white">
              {term.term_gpa?.toFixed(2) ?? "-"}
            </span>
          </span>
          <span className="dark:text-dark-300 text-gray-600">
            {t("academic_ops.transcript.cumulative_gpa", "GPA tich luy:")}{" "}
            <span className="font-bold text-gray-900 dark:text-white">
              {term.cumulative_gpa?.toFixed(2) ?? "-"}
            </span>
          </span>
          <span className="dark:text-dark-300 text-gray-600">
            {t("academic_ops.transcript.credits_earned", "TC tich luy:")}{" "}
            <span className="font-bold text-gray-900 dark:text-white">
              {term.credits_earned ?? 0}/{term.credits_attempted ?? 0}
            </span>
          </span>
        </div>
      </div>
      <Card className="dark:border-dark-600 dark:bg-dark-800 rounded-tl-none rounded-tr-none border border-gray-200">
        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <THead>
              <Tr>
                {[
                  t("academic_ops.transcript.columns.subject_code", "Ma mon"),
                  t("academic_ops.transcript.columns.subject_name", "Ten mon"),
                  t("academic_ops.transcript.columns.credits", "TC"),
                  t("academic_ops.transcript.columns.score", "Diem"),
                  t("academic_ops.transcript.columns.letter_grade", "Xep loai"),
                  t("academic_ops.transcript.columns.grade_point", "Diem he 4"),
                  t("academic_ops.transcript.columns.is_pass", "Ket qua"),
                ].map((col) => (
                  <Th
                    key={col}
                    className="text-gray-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-3 py-2 text-center text-xs font-medium"
                  >
                    {col}
                  </Th>
                ))}
              </Tr>
            </THead>
            <TBody>
              {(term.subjects ?? []).length === 0 ? (
                <Tr>
                  <Td
                    colSpan={7}
                    className="dark:text-dark-300 px-4 py-8 text-center text-sm text-gray-500"
                  >
                    <EmptyState text={t("academic_ops.common.no_data", "Khong co du lieu")} />
                  </Td>
                </Tr>
              ) : (
                term.subjects.map((sub, idx) => (
                  <Tr
                    key={`${sub.subject_code}-${idx}`}
                    className="dark:border-dark-700 border-b border-gray-100 hover:bg-gray-50 dark:hover:bg-dark-700"
                  >
                    <Td className="dark:text-dark-100 px-3 py-2 text-center text-sm">{sub.subject_code}</Td>
                    <Td className="dark:text-dark-100 max-w-xs px-3 py-2 text-sm">{sub.subject_name}</Td>
                    <Td className="dark:text-dark-100 px-3 py-2 text-center text-sm">{sub.credits}</Td>
                    <Td className="dark:text-dark-100 px-3 py-2 text-center text-sm">{sub.score ?? "-"}</Td>
                    <Td className="dark:text-dark-100 px-3 py-2 text-center text-sm font-semibold">{sub.letter_grade || "-"}</Td>
                    <Td className="dark:text-dark-100 px-3 py-2 text-center text-sm">{sub.grade_point ?? "-"}</Td>
                    <Td className="px-3 py-2 text-center text-sm">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          sub.is_pass
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {sub.is_pass
                          ? t("academic_ops.grade_scales.pass", "Dat")
                          : t("academic_ops.grade_scales.fail", "Truot")}
                      </span>
                    </Td>
                  </Tr>
                ))
              )}
            </TBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

// -----------------------------------------------------------------------

export function TranscriptPage() {
  const { t } = useTranslation();
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");

  const { data: studentsRes, isLoading: loadingStudents } = useQuery({
    queryKey: ["students_list_transcript"],
    queryFn: () => studentsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  const students: Array<{ id: number; user_fullname?: string; student_name?: string; code?: string; student_code?: string }> =
    studentsRes?.data?.items ?? studentsRes?.data?.students ?? [];

  const studentOptions = students.map((s) => ({
    value: String(s.id),
    label: `${s.student_code ?? s.code ?? ""} - ${s.user_fullname ?? s.student_name ?? ""}`.trim(),
  }));

  const {
    data: transcriptRes,
    isLoading: loadingTranscript,
    refetch: refetchTranscript,
  } = useQuery({
    queryKey: ["transcript", selectedStudentId],
    queryFn: () => transcriptApi.getTranscript(selectedStudentId),
    enabled: !!selectedStudentId,
  });

  const transcript = transcriptRes?.data ?? null;

  const recomputeMutation = useMutation({
    mutationFn: () => transcriptApi.recomputeGpa(selectedStudentId),
    onSuccess: async () => {
      toast.success(t("academic_ops.transcript.recompute_success", "Da tinh lai GPA thanh cong"));
      await refetchTranscript();
    },
    onError: () => {
      toast.error(t("academic_ops.transcript.recompute_error", "Tinh lai GPA that bai"));
    },
  });

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={DocumentChartBarIcon}
          title={t("academic_ops.transcript.title", "Bảng điểm & GPA sinh viên")}
          subtitle={t("academic_ops.transcript.subtitle", "Xem bảng điểm và GPA theo từng kỳ học")}
        />

        <div className="flex w-full flex-col gap-5">
          {/* Student selector */}
          <div className="dark:bg-dark-800 dark:border-dark-600 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="dark:text-dark-200 mb-1 block text-sm font-medium text-gray-700">
                  {t("academic_ops.transcript.select_student", "Chon sinh vien")}
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <UniSelectForm
                  placeholder={
                    loadingStudents
                      ? t("academic_ops.common.loading", "Dang tai...")
                      : t("academic_ops.transcript.student_placeholder", "Tim va chon sinh vien...")
                  }
                  options={studentOptions}
                  value={selectedStudentId}
                  onChange={(v) => setSelectedStudentId(v as string)}
                />
              </div>
              {selectedStudentId && (
                <UniButton
                  variant="primary"
                  onClick={() => recomputeMutation.mutate()}
                  disabled={recomputeMutation.isPending}
                  className="shrink-0"
                >
                  {recomputeMutation.isPending
                    ? t("academic_ops.common.loading", "Dang tinh...")
                    : t("academic_ops.transcript.recompute_button", "Tinh lai GPA")}
                </UniButton>
              )}
            </div>
          </div>

          {/* Summary card */}
          {transcript && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: t("academic_ops.transcript.cumulative_gpa", "GPA tich luy"),
                  value: transcript.cumulative_gpa?.toFixed(2) ?? "-",
                },
                {
                  label: t("academic_ops.transcript.total_credits", "Tong TC tich luy"),
                  value: transcript.total_credits_earned ?? 0,
                },
                {
                  label: t("academic_ops.transcript.num_terms", "So ky hoc"),
                  value: transcript.terms?.length ?? 0,
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="dark:bg-dark-800 dark:border-dark-600 rounded-lg border border-gray-200 bg-white p-4 text-center shadow-sm"
                >
                  <p className="dark:text-dark-300 text-sm text-gray-500">{label}</p>
                  <p className="text-primary-600 dark:text-primary-400 mt-1 text-2xl font-bold">{value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Loading spinner */}
          {loadingTranscript && (
            <div className="flex h-32 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-red-600" />
            </div>
          )}

          {/* Term tables */}
          {!loadingTranscript && !selectedStudentId && (
            <EmptyState
              icon={AcademicCapIcon}
              title={t("academic_ops.transcript.select_student", "Chọn sinh viên")}
              text={t("academic_ops.transcript.select_student_hint", "Vui lòng chọn sinh viên để xem bảng điểm")}
            />
          )}

          {!loadingTranscript && selectedStudentId && transcript && (
            <div>
              {(transcript.terms ?? []).length === 0 ? (
                <EmptyState text={t("academic_ops.transcript.no_terms", "Khong co du lieu bang diem")} />
              ) : (
                (transcript.terms as TermGpa[]).map((term) => (
                  <TermGpaTable key={term.semester_id} term={term} />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TranscriptPage;
