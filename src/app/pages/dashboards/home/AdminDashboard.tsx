import { useTranslation } from "react-i18next";
import {
  AcademicCapIcon,
  UsersIcon,
  BookOpenIcon,
  RectangleStackIcon,
  BuildingLibraryIcon,
  ExclamationTriangleIcon,
  PencilSquareIcon,
  PlusCircleIcon,
  CheckBadgeIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";

import { useAuthStore } from "@/stores/authStore";
import { ROLE_LABEL_VI, ROLE, isAdminRole } from "@/constants/roles";
import {
  WelcomeBanner,
  StatCard,
  AlertCard,
  ChartCard,
  DonutChart,
  BarChart,
  ListCard,
  QuickActionsCard,
} from "@/components/shared/widgets";
import { useAdminDashboard } from "./useAdminDashboard";

export function AdminDashboard() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const data = useAdminDashboard();
  const { counts, isLoading } = data;

  const roleKey = isAdminRole(user?.roles as Record<string, boolean> | undefined)
    ? ROLE.SCHOOL_ADMIN
    : ROLE.ADMIN;
  const greeting = t("dashboard.welcome.greeting", {
    name: user?.fullname || user?.username || t("dashboard.welcome.guest", "Quản trị viên"),
    defaultValue: "Xin chào, {{name}}",
  });

  const statusLabel = (s: string) =>
    s === "active"
      ? t("dashboard.status.active", "Hoạt động")
      : s === "inactive"
        ? t("dashboard.status.inactive", "Ngừng")
        : s;

  return (
    <div className="flex flex-col gap-4">
      <WelcomeBanner
        greeting={greeting}
        roleLabel={ROLE_LABEL_VI[roleKey]}
        academicYear={
          data.currentAcademicYear
            ? t("dashboard.context.year", {
                year: data.currentAcademicYear,
                defaultValue: "Niên khóa {{year}}",
              })
            : undefined
        }
        semester={
          data.currentSemester
            ? t("dashboard.context.semester", {
                semester: data.currentSemester,
                defaultValue: "Học kỳ {{semester}}",
              })
            : undefined
        }
      />

      {/* Stat grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={UsersIcon}
          label={t("dashboard.stats.students", "Tổng sinh viên")}
          value={counts.students}
          to="/management-user/student"
          loading={isLoading}
        />
        <StatCard
          icon={AcademicCapIcon}
          label={t("dashboard.stats.lecturers", "Tổng giảng viên")}
          value={counts.lecturers}
          to="/management-user/teacher"
          loading={isLoading}
        />
        <StatCard
          icon={BookOpenIcon}
          label={t("dashboard.stats.subjects", "Học phần")}
          value={counts.subjects}
          to="/academic-ops/subjects"
          loading={isLoading}
        />
        <StatCard
          icon={RectangleStackIcon}
          label={t("dashboard.stats.sections", "Lớp học phần")}
          value={counts.courseSections}
          to="/academic-ops/course-sections"
          loading={isLoading}
        />
        <StatCard
          icon={BuildingLibraryIcon}
          label={t("dashboard.stats.training_programs", "Chương trình đào tạo")}
          value={counts.trainingPrograms}
          to="/organization/programs"
          loading={isLoading}
        />
        <AlertCard
          icon={ExclamationTriangleIcon}
          label={t("dashboard.stats.warnings", "SV cảnh báo học vụ")}
          value={counts.academicWarnings}
          tone="warning"
          to="/academic-ops/academic-warnings"
          loading={isLoading}
        />
        <AlertCard
          icon={CheckBadgeIcon}
          label={t("dashboard.stats.appeals_pending", "Phúc khảo chờ xử lý")}
          value={counts.gradeAppealsPending}
          tone="info"
          to="/academic-ops/grade-appeals"
          loading={isLoading}
        />
        <AlertCard
          icon={CheckBadgeIcon}
          label={t("dashboard.stats.eligible_graduates", "SV đủ ĐK tốt nghiệp")}
          value={counts.eligibleGraduates}
          tone="info"
          to="/academic-ops/graduation"
          loading={isLoading}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title={t("dashboard.charts.subject_status", "Phân bố học phần theo trạng thái")}
        >
          <DonutChart
            labels={data.subjectStatusDist.map((d) => statusLabel(d.label))}
            series={data.subjectStatusDist.map((d) => d.value)}
            emptyText={t("dashboard.common.no_data", "Chưa có dữ liệu")}
          />
        </ChartCard>
        <ChartCard
          title={t("dashboard.charts.sections_by_semester", "Lớp học phần theo học kỳ")}
        >
          <BarChart
            categories={data.sectionsBySemester.map((d) => d.label)}
            series={[
              {
                name: t("dashboard.stats.sections", "Lớp học phần"),
                data: data.sectionsBySemester.map((d) => d.value),
              },
            ]}
            emptyText={t("dashboard.common.no_data", "Chưa có dữ liệu")}
          />
        </ChartCard>
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ListCard
          title={t("dashboard.lists.pending_appeals", "Phúc khảo chờ xử lý")}
          rows={data.pendingAppeals.map((r) => ({
            label: r.label,
            badge: t("dashboard.status.pending", "Chờ xử lý"),
            badgeTone: "warning" as const,
          }))}
          to="/academic-ops/grade-appeals"
          viewAllLabel={t("dashboard.common.view_all", "Xem tất cả")}
          emptyText={t("dashboard.lists.no_appeals", "Không có phúc khảo chờ xử lý")}
        />
        <ListCard
          title={t("dashboard.lists.eligible_graduates", "SV đủ điều kiện tốt nghiệp")}
          rows={data.eligibleStudents.map((r) => ({
            label: r.label,
            value: r.value,
            badge: t("dashboard.status.eligible", "Đủ ĐK"),
            badgeTone: "success" as const,
          }))}
          to="/academic-ops/graduation"
          viewAllLabel={t("dashboard.common.view_all", "Xem tất cả")}
          emptyText={t("dashboard.lists.no_graduates", "Chưa có SV đủ điều kiện")}
        />
      </div>

      {/* Quick actions */}
      <QuickActionsCard
        title={t("dashboard.quick_actions.title", "Truy cập nhanh")}
        actions={[
          {
            label: t("dashboard.quick_actions.grade_entry", "Nhập điểm"),
            icon: PencilSquareIcon,
            to: "/academic-ops/grade-entry",
          },
          {
            label: t("dashboard.quick_actions.add_section", "Thêm lớp HP"),
            icon: PlusCircleIcon,
            to: "/academic-ops/course-sections",
          },
          {
            label: t("dashboard.quick_actions.graduation", "Xét tốt nghiệp"),
            icon: CheckBadgeIcon,
            to: "/academic-ops/graduation",
          },
          {
            label: t("dashboard.quick_actions.users", "Quản lý người dùng"),
            icon: Cog6ToothIcon,
            to: "/management-user/account",
          },
        ]}
      />
    </div>
  );
}

export default AdminDashboard;
