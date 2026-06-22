import { useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { AcademicCapIcon } from "@heroicons/react/20/solid";

import { courseSectionApi, type CourseSection } from "@/apis/modules/course_sections";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { Breadcrumb } from "@/components/shared/entity/Breadcrumb";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { UrlSyncedTabs } from "@/components/shared/Tabs";

import EnrollmentsPage from "../../enrollments/index";
import ScoreComponentsPage from "../../score-components/index";
import GradeEntryPage from "../../grade-entry/index";
import ClassProgressPanel from "./ClassProgressPanel";

const subjectApi = createCrudApi("uni_subjects");
const semesterApi = createCrudApi("semesters");

/** Raw section may carry resolved name fields the typed interface does not declare. */
type RawSection = CourseSection & {
  subject_name?: string;
  subject_code?: string;
  semester_name?: string;
};

function statusLabel(status: string, t: ReturnType<typeof useTranslation>["t"]) {
  const map: Record<string, string> = {
    open: t("academic_ops.course_sections.status.open", "Đang mở"),
    closed: t("academic_ops.course_sections.status.closed", "Đã đóng"),
    cancelled: t("academic_ops.course_sections.status.cancelled", "Đã hủy"),
  };
  return map[status] ?? status;
}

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

function SectionInfoPanel({
  section,
  subjectLabel,
  semesterLabel,
}: {
  section?: RawSection;
  subjectLabel?: string;
  semesterLabel?: string;
}) {
  const { t } = useTranslation();
  if (!section) return null;
  return (
    <div className="dark:border-dark-600 dark:bg-dark-800 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <InfoRow label={t("academic_ops.course_sections.columns.code", "Mã lớp")} value={section.code} />
      <InfoRow label={t("academic_ops.course_sections.columns.subject", "Học phần")} value={subjectLabel} />
      <InfoRow label={t("academic_ops.course_sections.columns.semester", "Học kỳ")} value={semesterLabel} />
      <InfoRow label={t("academic_ops.course_sections.columns.lecturer_id", "GV")} value={section.lecturer_id} />
      <InfoRow label={t("academic_ops.course_sections.columns.max_capacity", "Sĩ số")} value={section.max_capacity} />
      <InfoRow
        label={t("academic_ops.course_sections.columns.status", "Trạng thái")}
        value={section.status ? statusLabel(section.status, t) : undefined}
      />
    </div>
  );
}

export function CourseSectionDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: res, isLoading } = useQuery({
    queryKey: ["course_sections", "detail", id],
    queryFn: () => courseSectionApi.getById(id!),
    enabled: !!id,
  });

  const section: RawSection | undefined =
    (res?.data?.data ?? res?.data)?.course_section ?? undefined;

  // Resolve subject / semester names: prefer fields on the section, else look them up.
  const hasSubjectName = !!(section?.subject_name || section?.subject_code);
  const hasSemesterName = !!section?.semester_name;

  const { data: subjectsRes } = useQuery({
    queryKey: ["uni_subjects"],
    queryFn: () => subjectApi.list({ per_page: -1 }),
    enabled: !!section && !hasSubjectName,
  });
  const { data: semestersRes } = useQuery({
    queryKey: ["semesters"],
    queryFn: () => semesterApi.list({ per_page: -1 }),
    enabled: !!section && !hasSemesterName,
  });

  const subjectLabel = useMemo(() => {
    if (!section) return undefined;
    if (section.subject_code || section.subject_name) {
      return `${section.subject_code ?? ""}${
        section.subject_code && section.subject_name ? " - " : ""
      }${section.subject_name ?? ""}`.trim();
    }
    const root = (subjectsRes as any)?.data?.data ?? (subjectsRes as any)?.data ?? {};
    const list: any[] = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
    const found = list.find((s) => String(s.id) === String(section.subject_id));
    return found ? `${found.code} - ${found.title ?? found.name ?? found.id}` : undefined;
  }, [section, subjectsRes]);

  const semesterLabel = useMemo(() => {
    if (!section) return undefined;
    if (section.semester_name) return section.semester_name;
    const root = (semestersRes as any)?.data?.data ?? (semestersRes as any)?.data ?? {};
    const list: any[] = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
    const found = list.find((s) => String(s.id) === String(section.semester_id));
    return found ? (found.name ?? found.title ?? String(found.id)) : undefined;
  }, [section, semestersRes]);

  const tabs = useMemo(
    () => [
      {
        id: "info",
        title: t("academic_ops.course_sections.detail.tab_info", "Thông tin"),
        content: (
          <SectionInfoPanel
            section={section}
            subjectLabel={subjectLabel}
            semesterLabel={semesterLabel}
          />
        ),
      },
      {
        id: "students",
        title: t("academic_ops.enrollments.tab_title", "Sinh viên"),
        content: id ? <EnrollmentsPage sectionId={id} /> : null,
      },
      {
        id: "score-components",
        title: t("academic_ops.score_components.tab_title", "Đầu điểm"),
        content: id ? <ScoreComponentsPage sectionId={id} /> : null,
      },
      {
        id: "grade-entry",
        title: t("academic_ops.grade_entry.tab_title", "Nhập điểm"),
        content: id ? <GradeEntryPage sectionId={id} /> : null,
      },
      {
        // C4 — Bảng tiến độ học của lớp cho GV (US-TL §5 nhóm C).
        id: "learning-progress",
        title: t("hoc_tap.class_progress.tab_title", "Tiến độ học"),
        content: id ? <ClassProgressPanel sectionId={id} /> : null,
      },
    ],
    [t, section, id, subjectLabel, semesterLabel],
  );

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumb
          className="mb-2"
          items={[
            {
              label: t("academic_ops.course_sections.page.title", "Lớp học phần"),
              onClick: () => navigate("/academic-ops/course-sections"),
            },
            {
              label: section
                ? section.code
                : t("academic_ops.course_sections.detail.page_title", "Chi tiết lớp học phần"),
            },
          ]}
        />

        <PageHeader
          icon={AcademicCapIcon}
          title={
            section
              ? section.code
              : t("academic_ops.course_sections.detail.page_title", "Chi tiết lớp học phần")
          }
          subtitle={t(
            "academic_ops.course_sections.detail.page_subtitle",
            "Thông tin, sinh viên và điểm của lớp học phần",
          )}
          back="/academic-ops/course-sections"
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

export default CourseSectionDetailPage;
