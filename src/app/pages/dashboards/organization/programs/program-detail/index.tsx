import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";

// Components
import { EntityBackHeader } from "@/components/shared/entity/EntityBackHeader";

// APIs
import { TrainingProgramsApi } from "@/apis/modules/training_programs";
import { listProgramSubjects } from "@/apis/modules/program_subjects";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

// Types
import { TrainingProgram } from "../programs-datatable/programTypes";
import { TabsContainer } from "@/components/shared/entity/TabsContainer";
import BookIcon from "@/assets/icons/BookIcon";
import { InfoRow } from "@/components/shared/entity/InfoRow";
import { StatusBadge } from "@/components/shared/entity/StatusBadge";
import { SectionCard } from "@/components/shared/entity/SectionCard";

// ── Curriculum tab ────────────────────────────────────────────────────────────

function CurriculumTab({ programId }: { programId: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ["program_subjects", programId],
    queryFn: () => listProgramSubjects(programId),
    enabled: !!programId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-red-600" />
      </div>
    );
  }

  const items: any[] = data?.data?.items ?? [];

  if (!items.length) {
    return (
      <div className="py-10 text-center text-gray-400 dark:text-gray-500">
        {t("programs_page.tabs.curriculum_empty")}
      </div>
    );
  }

  // Group by semester_no (null → semester 0)
  const bySemester: Record<number, any[]> = {};
  for (const item of items) {
    const sem = item.semester_no ?? 0;
    if (!bySemester[sem]) bySemester[sem] = [];
    bySemester[sem].push(item);
  }
  const semesters = Object.keys(bySemester)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-6 p-2">
      {semesters.map((sem) => (
        <div key={sem} className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="bg-gray-50 px-4 py-3 dark:bg-gray-800">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {sem === 0
                ? t("programs_page.tabs.elective")
                : `${t("programs_page.tabs.semester")} ${sem}`}
            </h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t("programs_page.tabs.subject_code")}
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t("programs_page.tabs.subject_name")}
                </th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t("programs_page.tabs.credits")}
                </th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t("programs_page.tabs.required")}
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t("programs_page.tabs.elective_group")}
                </th>
              </tr>
            </thead>
            <tbody>
              {bySemester[sem].map((item: any, idx: number) => (
                <tr
                  key={item.id}
                  className={
                    idx % 2 === 0
                      ? "bg-white dark:bg-gray-900"
                      : "bg-gray-50 dark:bg-gray-800"
                  }
                >
                  <td className="px-4 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                    {item.subject_code || "-"}
                  </td>
                  <td className="px-4 py-2 text-gray-900 dark:text-gray-100">
                    {item.subject_name || "-"}
                  </td>
                  <td className="px-4 py-2 text-center text-gray-700 dark:text-gray-300">
                    {item.credits_override ?? item.credits ?? "-"}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {item.is_required ? (
                      <span className="inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900 dark:text-red-300">
                        {t("programs_page.tabs.required")}
                      </span>
                    ) : (
                      <span className="inline-block rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                        {t("programs_page.tabs.elective")}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
                    {item.elective_group || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

// ── Subjects tab ──────────────────────────────────────────────────────────────

function SubjectsTab({ programId }: { programId: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ["program_subjects_flat", programId],
    queryFn: () => listProgramSubjects(programId),
    enabled: !!programId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-red-600" />
      </div>
    );
  }

  const items: any[] = data?.data?.items ?? [];

  if (!items.length) {
    return (
      <div className="py-10 text-center text-gray-400 dark:text-gray-500">
        {t("programs_page.tabs.subjects_empty")}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              #
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.subject_code")}
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.subject_name")}
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.credits")}
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.semester")}
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.required")}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item: any, idx: number) => (
            <tr
              key={item.id}
              className={
                idx % 2 === 0
                  ? "bg-white dark:bg-gray-900"
                  : "bg-gray-50 dark:bg-gray-800"
              }
            >
              <td className="px-4 py-2 text-xs text-gray-400 dark:text-gray-500">
                {idx + 1}
              </td>
              <td className="px-4 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                {item.subject_code || "-"}
              </td>
              <td className="px-4 py-2 text-gray-900 dark:text-gray-100">
                {item.subject_name || "-"}
              </td>
              <td className="px-4 py-2 text-center text-gray-700 dark:text-gray-300">
                {item.credits_override ?? item.credits ?? "-"}
              </td>
              <td className="px-4 py-2 text-center text-gray-700 dark:text-gray-300">
                {item.semester_no ?? "-"}
              </td>
              <td className="px-4 py-2 text-center">
                {item.is_required ? (
                  <span className="inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900 dark:text-red-300">
                    {t("programs_page.tabs.required")}
                  </span>
                ) : (
                  <span className="inline-block rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                    {t("programs_page.tabs.elective")}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Students tab ──────────────────────────────────────────────────────────────

function StudentsTab({ programId }: { programId: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ["program_students", programId],
    queryFn: () =>
      ApiService.axiosRequest(
        `${ENDPOINT.V3}/students`,
        { method: "GET" },
        { training_program_id: Number(programId), per_page: -1 },
        { showError: true, showWarn: true },
      ),
    enabled: !!programId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-red-600" />
      </div>
    );
  }

  const items: any[] =
    (data as any)?.data?.items ?? (data as any)?.data?.students ?? [];

  if (!items.length) {
    return (
      <div className="py-10 text-center text-gray-400 dark:text-gray-500">
        {t("programs_page.tabs.students_empty")}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              #
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.student_code")}
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.student_name")}
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.class")}
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.gpa")}
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
              {t("programs_page.tabs.academic_status")}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((s: any, idx: number) => (
            <tr
              key={s.id}
              className={
                idx % 2 === 0
                  ? "bg-white dark:bg-gray-900"
                  : "bg-gray-50 dark:bg-gray-800"
              }
            >
              <td className="px-4 py-2 text-xs text-gray-400 dark:text-gray-500">
                {idx + 1}
              </td>
              <td className="px-4 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                {s.code || "-"}
              </td>
              <td className="px-4 py-2 font-medium text-gray-900 dark:text-gray-100">
                {s.fullname || "-"}
              </td>
              <td className="px-4 py-2 text-gray-700 dark:text-gray-300">
                {s.nominal_class_name || "-"}
              </td>
              <td className="px-4 py-2 text-center text-gray-700 dark:text-gray-300">
                {s.gpa != null ? Number(s.gpa).toFixed(2) : "-"}
              </td>
              <td className="px-4 py-2">
                <span
                  className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
                    s.academic_status === "active"
                      ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                      : s.academic_status === "graduated"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {s.academic_status_display_name || s.academic_status || "-"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function ProgramDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();

  const {
    data: programResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["training_program", id],
    queryFn: () => {
      if (!id) throw new Error("Program ID is required");
      return TrainingProgramsApi.fetchTrainingProgramById(id);
    },
    enabled: !!id,
    retry: 2,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p>{t("programs_page.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("programs_page.error.load_failed")}
          </p>
          <Button color="info" onClick={() => refetch()}>
            {t("programs_page.buttons.retry")}
          </Button>
        </div>
      </div>
    );
  }

  const program =
    programResponse?.data?.training_program || ({} as TrainingProgram);

  return (
    <div className="dark:bg-dark-900 bg-gray-50">
      <EntityBackHeader
        title={program.program_name || t("programs_page.detail.title")}
        icon={BookIcon}
        backText={t("programs_page.detail.back_to_list")}
      />

      <TabsContainer
        tabs={[
          {
            id: 0,
            title: t("programs_page.tabs.overview"),
            content: (
              <SectionCard>
                <div className="mb-8 flex items-center justify-center">
                  <div className="ml-4">
                    <h2 className="text-primary-600 dark:text-primary-400 text-2xl font-semibold">
                      {program.program_name}
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-12 gap-y-6">
                  <div className="space-y-6">
                    <InfoRow
                      label={t("programs_page.columns.program_id")}
                      value={program.program_id || t("programs_page.no_data")}
                    />
                    <InfoRow
                      label={t("programs_page.columns.program_name")}
                      value={program.program_name || t("programs_page.no_data")}
                    />
                    <InfoRow
                      label={t("programs_page.columns.status")}
                      value={
                        <StatusBadge
                          isActive={program.is_active}
                          activeText={t("programs_page.status.active")}
                          inactiveText={t("programs_page.status.inactive")}
                        />
                      }
                    />
                    <InfoRow
                      label={t("programs_page.columns.faculty_name")}
                      value={program.faculty_name || t("programs_page.no_data")}
                    />
                    <InfoRow
                      label={t("programs_page.columns.major")}
                      value={program.major_name || t("programs_page.no_data")}
                    />
                    <InfoRow
                      label={t("programs_page.columns.training_structure")}
                      value={
                        program.education_system_display_name ||
                        program.education_system ||
                        t("programs_page.no_data")
                      }
                    />
                    <InfoRow
                      label={t("programs_page.columns.credits_total")}
                      value={
                        program.credits_text ||
                        (program.credits_total
                          ? program.credits_total.toString()
                          : t("programs_page.no_data"))
                      }
                    />
                    <InfoRow
                      label={t("programs_page.columns.duration_years")}
                      value={
                        program.duration_text ||
                        (program.duration_years
                          ? `${program.duration_years} ${t("programs_page.years")}`
                          : t("programs_page.no_data"))
                      }
                    />
                  </div>

                  <div className="space-y-6">
                    <InfoRow
                      label={t("programs_page.columns.level")}
                      value={
                        program.level_display_name ||
                        program.level ||
                        t("programs_page.no_data")
                      }
                    />
                    <InfoRow
                      label={t("programs_page.columns.program_type")}
                      value={
                        program.program_type_display_name ||
                        program.program_type ||
                        t("programs_page.no_data")
                      }
                    />
                    <InfoRow
                      label={t("programs_page.columns.degree_type")}
                      value={
                        program.degree_type_display_name ||
                        program.degree_type ||
                        t("programs_page.no_data")
                      }
                    />
                    <InfoRow
                      label={t("programs_page.columns.delivery_type")}
                      value={
                        program.delivery_type_display_name ||
                        program.delivery_type ||
                        t("programs_page.no_data")
                      }
                    />
                    <InfoRow
                      label={t("programs_page.columns.updated_at")}
                      value={
                        program.updated_at
                          ? new Date(program.updated_at).toLocaleDateString(
                              "vi-VN",
                            )
                          : t("programs_page.no_data")
                      }
                    />
                  </div>
                </div>

                {program.description && (
                  <div className="mt-8 space-y-6">
                    <div className="dark:border-dark-600 border-b border-gray-100 pb-3">
                      <span className="dark:text-dark-300 text-sm text-gray-600">
                        {t("programs_page.columns.description")}
                      </span>
                      <div className="dark:text-dark-100 mt-2 text-sm text-gray-900">
                        {program.description || t("programs_page.no_data")}
                      </div>
                    </div>
                  </div>
                )}
              </SectionCard>
            ),
          },
          {
            id: 1,
            title: t("programs_page.tabs.curriculum"),
            content: (
              <SectionCard>
                <CurriculumTab programId={id!} />
              </SectionCard>
            ),
          },
          {
            id: 2,
            title: t("programs_page.tabs.subjects"),
            content: (
              <SectionCard>
                <SubjectsTab programId={id!} />
              </SectionCard>
            ),
          },
          {
            id: 3,
            title: t("programs_page.tabs.students"),
            content: (
              <SectionCard>
                <StudentsTab programId={id!} />
              </SectionCard>
            ),
          },
        ]}
      />
    </div>
  );
}
