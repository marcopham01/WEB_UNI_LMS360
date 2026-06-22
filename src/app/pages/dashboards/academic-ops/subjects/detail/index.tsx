import { useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { subjectsApi, type UniSubject } from "@/apis/modules/uni_subjects";
import { PageHeader } from "@/components/shared/PageHeader";
import { Breadcrumb } from "@/components/shared/entity/Breadcrumb";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { UrlSyncedTabs } from "@/components/shared/Tabs";
import ProgramIcon from "@/assets/icons/ProgramIcon";

import PrerequisitesPage from "../../prerequisites/index";
import EquivalencesPage from "../../equivalences/index";

/** Renders "—" (muted) for null / undefined / empty-string values. */
function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  const isEmpty =
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "");
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 dark:border-dark-700 sm:flex-row sm:items-center sm:gap-4">
      <span className="dark:text-dark-300 w-full text-sm font-medium text-gray-500 sm:w-56">
        {label}
      </span>
      {isEmpty ? (
        <span className="dark:text-dark-400 text-sm text-gray-400">—</span>
      ) : (
        <span className="dark:text-dark-100 text-sm text-gray-900">{value}</span>
      )}
    </div>
  );
}

function SubjectInfoPanel({ subject }: { subject?: UniSubject }) {
  const { t } = useTranslation();
  if (!subject) return null;
  const typeLabel: Record<string, string> = {
    required: t("academic_ops.subjects.subject_type.required", "Bắt buộc"),
    elective: t("academic_ops.subjects.subject_type.elective", "Tự chọn"),
  };
  const gradeLabel: Record<string, string> = {
    numeric: t("academic_ops.subjects.grade_kind.numeric", "Điểm số"),
    pass_fail: t("academic_ops.subjects.grade_kind.pass_fail", "Đạt/Không đạt"),
  };
  const statusLabel =
    subject.status === "active"
      ? t("academic_ops.common.status_active", "Hoạt động")
      : t("academic_ops.common.status_inactive", "Ngừng");
  return (
    <div className="dark:border-dark-600 dark:bg-dark-800 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <InfoRow label={t("academic_ops.subjects.columns.code", "Mã HP")} value={subject.code} />
      <InfoRow label={t("academic_ops.subjects.columns.name", "Tên học phần")} value={subject.name} />
      <InfoRow label={t("academic_ops.subjects.columns.english_name", "Tên tiếng Anh")} value={subject.english_name} />
      <InfoRow label={t("academic_ops.subjects.columns.credits", "Số TC")} value={subject.credits} />
      <InfoRow label={t("academic_ops.subjects.columns.theory_hours", "Tiết LT")} value={subject.theory_hours} />
      <InfoRow label={t("academic_ops.subjects.columns.practice_hours", "Tiết TH")} value={subject.practice_hours} />
      <InfoRow label={t("academic_ops.subjects.columns.subject_type", "Loại HP")} value={typeLabel[subject.subject_type] ?? subject.subject_type} />
      <InfoRow label={t("academic_ops.subjects.columns.grade_kind", "Hình thức đánh giá")} value={gradeLabel[subject.grade_kind] ?? subject.grade_kind} />
      <InfoRow label={t("academic_ops.subjects.columns.status", "Trạng thái")} value={statusLabel} />
    </div>
  );
}

export function SubjectDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: res, isLoading } = useQuery({
    queryKey: ["uni_subjects", "detail", id],
    queryFn: () => subjectsApi.getById(id!),
    enabled: !!id,
  });

  const subject: UniSubject | undefined =
    (res?.data?.data ?? res?.data)?.subject ?? undefined;

  const tabs = useMemo(
    () => [
      {
        id: "info",
        title: t("academic_ops.subjects.detail.tab_info", "Thông tin"),
        content: <SubjectInfoPanel subject={subject} />,
      },
      {
        id: "prerequisites",
        title: t("academic_ops.prerequisites.tab_title", "Điều kiện tiên quyết"),
        content: id ? <PrerequisitesPage subjectId={id} /> : null,
      },
      {
        id: "equivalences",
        title: t("academic_ops.equivalences.tab_title", "Học phần tương đương"),
        content: id ? <EquivalencesPage subjectId={id} /> : null,
      },
    ],
    [t, subject, id],
  );

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumb
          className="mb-2"
          items={[
            {
              label: t("academic_ops.subjects.page_title", "Học phần"),
              onClick: () => navigate("/academic-ops/subjects"),
            },
            {
              label: subject
                ? `${subject.code} — ${subject.name}`
                : t("academic_ops.subjects.detail.page_title", "Chi tiết học phần"),
            },
          ]}
        />

        <PageHeader
          icon={ProgramIcon}
          title={
            subject
              ? `${subject.code} — ${subject.name}`
              : t("academic_ops.subjects.detail.page_title", "Chi tiết học phần")
          }
          subtitle={t("academic_ops.subjects.detail.page_subtitle", "Thông tin và quan hệ học phần")}
          back="/academic-ops/subjects"
        />

        {isLoading ? (
          <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />
        ) : (
          <UrlSyncedTabs tabs={tabs} />
        )}
      </div>
    </div>
  );
}

export default SubjectDetailPage;
