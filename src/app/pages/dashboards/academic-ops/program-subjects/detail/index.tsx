import { useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { Breadcrumb } from "@/components/shared/entity/Breadcrumb";
import { UrlSyncedTabs } from "@/components/shared/Tabs";
import BookIcon from "@/assets/icons/BookIcon";

import ProgramSubjectsPage from "../index";
import ElectiveGroupsPage from "../../elective-groups/index";

const trainingProgramsApi = createCrudApi("training_programs");

export function ProgramSubjectsDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: res } = useQuery({
    queryKey: ["training_programs", "detail", id],
    queryFn: () => trainingProgramsApi.getById(id!),
    enabled: !!id,
  });

  const program: any =
    (res?.data?.data ?? res?.data)?.training_program ?? undefined;

  const tabs = useMemo(
    () => [
      {
        id: "required",
        title: t("academic_ops.program_subjects.tab_title", "Học phần bắt buộc"),
        content: id ? <ProgramSubjectsPage programId={id} /> : null,
      },
      {
        id: "elective-groups",
        title: t("academic_ops.elective_groups.tab_title", "Nhóm tự chọn"),
        content: id ? <ElectiveGroupsPage programId={id} /> : null,
      },
    ],
    [t, id],
  );

  const title = program
    ? `${program.code ?? ""} — ${program.name ?? program.title ?? ""}`.trim().replace(/^—\s*/, "")
    : t("academic_ops.program_subjects.detail.page_title", "Khung chương trình đào tạo");

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumb
          className="mb-2"
          items={[
            {
              label: t("academic_ops.program_subjects.page_title", "Khung CTĐT — Học phần"),
              onClick: () => navigate("/academic-ops/program-subjects"),
            },
            { label: title },
          ]}
        />

        <PageHeader
          icon={BookIcon}
          title={title}
          subtitle={t(
            "academic_ops.program_subjects.detail.page_subtitle",
            "Học phần và nhóm tự chọn của chương trình",
          )}
          back="/academic-ops/program-subjects"
        />

        <UrlSyncedTabs tabs={tabs} />
      </div>
    </div>
  );
}

export default ProgramSubjectsDetailPage;
