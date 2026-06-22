import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { academicWarningsApi, AcademicWarning } from "@/apis/modules/academic_warnings";
import { normalizeString } from "@/utils/stringUtils";
import { semestersApi, Semester } from "@/apis/modules/semesters";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Card, Table, THead, TBody, Tr, Th, Td, Button } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import clsx from "clsx";

// -----------------------------------------------------------------------

function WarningLevelBadge({ level }: { level: number }) {
  const { t } = useTranslation();

  const styles = {
    1: { cls: "bg-yellow-100 text-yellow-700", label: t("academic_ops.academic_warnings.level_1", "Canh bao lan 1") },
    2: { cls: "bg-orange-100 text-orange-700", label: t("academic_ops.academic_warnings.level_2", "Canh bao lan 2") },
    3: { cls: "bg-red-100 text-red-700", label: t("academic_ops.academic_warnings.level_3", "Buoc thoi hoc") },
  };

  const config = styles[level as 1 | 2 | 3] ?? { cls: "bg-gray-100 text-gray-600", label: `Level ${level}` };

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        config.cls,
      )}
    >
      {config.label}
    </span>
  );
}

// -----------------------------------------------------------------------

export function AcademicWarningsPage() {
  const { t } = useTranslation();
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");

  // Load semesters for filter
  const { data: semestersRes, isLoading: loadingSemesters } = useQuery({
    queryKey: ["semesters_for_warnings"],
    queryFn: () => semestersApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  const semesters: Semester[] = semestersRes?.data?.items ?? semestersRes?.data ?? [];
  const semesterOptions = [
    { value: "", label: t("academic_ops.academic_warnings.all_semesters", "Tat ca hoc ky") },
    ...semesters.map((s) => ({ value: String(s.id), label: s.name })),
  ];

  // Load warnings
  const {
    data: warningsRes,
    isLoading: loadingWarnings,
    error,
    refetch,
  } = useQuery({
    queryKey: ["academic_warnings", selectedSemesterId],
    queryFn: () =>
      academicWarningsApi.list(
        selectedSemesterId ? { semester_id: selectedSemesterId } : {},
      ),
  });

  const warnings: AcademicWarning[] = useMemo(() => {
    const raw = warningsRes?.data?.items ?? warningsRes?.data ?? [];
    if (!searchTerm) return raw;
    const norm = normalizeString(searchTerm);
    return raw.filter(
      (w: AcademicWarning) =>
        normalizeString(w.student_name ?? "").includes(norm) ||
        normalizeString(w.student_code ?? "").includes(norm),
    );
  }, [warningsRes, searchTerm]);

  const isLoading = loadingSemesters || loadingWarnings;

  const columns = [
    t("academic_ops.academic_warnings.columns.stt", "STT"),
    t("academic_ops.academic_warnings.columns.student_code", "MSSV"),
    t("academic_ops.academic_warnings.columns.student_name", "Ho ten"),
    t("academic_ops.academic_warnings.columns.semester", "Hoc ky"),
    t("academic_ops.academic_warnings.columns.warning_level", "Muc canh bao"),
    t("academic_ops.academic_warnings.columns.cumulative_gpa", "GPA tich luy"),
    t("academic_ops.academic_warnings.columns.credits_earned", "TC tich luy"),
    t("academic_ops.academic_warnings.columns.note", "Ghi chu"),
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

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title={t("academic_ops.academic_warnings.title", "Canh bao hoc vu")}
          subtitle={
            warnings.length > 0
              ? t("academic_ops.academic_warnings.subtitle", "Co {{count}} sinh vien bi canh bao", {
                  count: warnings.length,
                })
              : t("academic_ops.academic_warnings.subtitle_empty", "Khong co sinh vien bi canh bao")
          }
        />

        <div className="flex w-full flex-col gap-5">
          {/* Filters */}
          <div className="mb-6">
            <FilterBar
              filters={
                <UniSelectForm
                  placeholder={t("academic_ops.academic_warnings.semester_placeholder", "Chon hoc ky")}
                  options={semesterOptions}
                  value={selectedSemesterId}
                  onChange={(v) => setSelectedSemesterId(v as string)}
                  className="w-52 shrink-0"
                />
              }
              searchValue={searchTerm}
              onSearchChange={setSearchTerm}
              searchPlaceholder={t("academic_ops.academic_warnings.search_placeholder", "Tim kiem theo ten hoac MSSV...")}
            />
          </div>

          {/* Summary badges */}
          {warnings.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {[1, 2, 3].map((level) => {
                const count = warnings.filter((w) => w.warning_level === level).length;
                if (!count) return null;
                return (
                  <div
                    key={level}
                    className="dark:bg-dark-800 dark:border-dark-600 rounded-lg border border-gray-200 bg-white px-4 py-2 shadow-sm"
                  >
                    <WarningLevelBadge level={level} />
                    <span className="ml-2 text-sm font-semibold text-gray-700 dark:text-white">
                      {count} {t("academic_ops.academic_warnings.students", "sinh vien")}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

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
                  {warnings.length === 0 ? (
                    <Tr>
                      <Td
                        colSpan={columns.length}
                        className="dark:text-dark-300 px-4 py-12 text-center text-sm text-gray-500"
                      >
                        <EmptyState
                          title={t(
                            "academic_ops.academic_warnings.empty_title",
                            "Không có cảnh báo",
                          )}
                          text={t(
                            "academic_ops.academic_warnings.empty_text",
                            "Không có sinh viên nào bị cảnh báo học vụ trong kỳ này",
                          )}
                        />
                      </Td>
                    </Tr>
                  ) : (
                    warnings.map((w, idx) => (
                      <Tr
                        key={`${w.student_id}-${w.semester_id}-${idx}`}
                        className="dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50"
                      >
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm">{idx + 1}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm font-mono">{w.student_code}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm">{w.student_name}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm">{w.semester_name}</Td>
                        <Td className="px-4 py-3 text-center">
                          <WarningLevelBadge level={w.warning_level} />
                        </Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm">
                          {w.cumulative_gpa?.toFixed(2) ?? "-"}
                        </Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm">
                          {w.credits_earned ?? "-"}
                        </Td>
                        <Td className="dark:text-dark-300 max-w-xs px-4 py-3 text-sm text-gray-500">
                          {w.note || "-"}
                        </Td>
                      </Tr>
                    ))
                  )}
                </TBody>
              </Table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default AcademicWarningsPage;
