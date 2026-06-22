import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
  BookOpenIcon,
  AcademicCapIcon,
  PencilSquareIcon,
  ChatBubbleLeftRightIcon,
  DocumentChartBarIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

import { Page } from "@/components/shared/Page";
import { useAuthStore } from "@/stores/authStore";
import { isAdminRole } from "@/constants/roles";
import AdminDashboard from "./AdminDashboard";

type QuickLink = {
  to: string;
  title: string;
  desc: string;
  icon: typeof BookOpenIcon;
};

// Real routes taken from the navigation tree (src/app/navigation/segments).
const TEACHER_LINKS: QuickLink[] = [
  {
    to: "/classsection-course/my-courses?tab=chinh_khoa",
    title: "Khoá học của tôi",
    desc: "Lớp học phần bạn phụ trách",
    icon: BookOpenIcon,
  },
  {
    to: "/academic-ops/course-sections",
    title: "Lớp học phần",
    desc: "Danh sách lớp học phần",
    icon: AcademicCapIcon,
  },
  {
    to: "/academic-ops/grade-entry",
    title: "Nhập điểm",
    desc: "Nhập & quản lý điểm thành phần",
    icon: PencilSquareIcon,
  },
  {
    to: "/academic-ops/grade-appeals",
    title: "Phúc khảo điểm",
    desc: "Xử lý yêu cầu phúc khảo",
    icon: ChatBubbleLeftRightIcon,
  },
];

const STUDENT_LINKS: QuickLink[] = [
  {
    to: "/classsection-course/my-courses",
    title: "Khoá học của tôi",
    desc: "Các khoá học bạn tham gia",
    icon: BookOpenIcon,
  },
  {
    to: "/academic-ops/transcript",
    title: "Bảng điểm & GPA",
    desc: "Xem kết quả học tập",
    icon: DocumentChartBarIcon,
  },
  {
    to: "/academic-ops/enrollments",
    title: "Đăng ký học phần",
    desc: "Đăng ký lớp học phần",
    icon: ClipboardDocumentListIcon,
  },
];

function QuickLinks({ links }: { links: QuickLink[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          className="group dark:border-dark-600 dark:bg-dark-700 flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="bg-primary-50 text-primary-600 dark:bg-dark-600 flex size-11 shrink-0 items-center justify-center rounded-lg">
            <l.icon className="size-6" />
          </span>
          <span className="min-w-0">
            <span className="group-hover:text-primary-600 dark:text-dark-100 block font-semibold text-gray-800">
              {l.title}
            </span>
            <span className="dark:text-dark-300 block text-sm text-gray-500">
              {l.desc}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const isAdmin = isAdminRole(
    user?.roles as Record<string, boolean> | undefined,
  );
  const isTeacher = useAuthStore((s) => s.isAccountTeacher());
  const roles = (user?.roles ?? {}) as Record<string, boolean>;
  const isStudent = !!roles["student"];

  const quickLinks = isTeacher
    ? TEACHER_LINKS
    : isStudent
      ? STUDENT_LINKS
      : null;

  return (
    <Page title={t("dashboard.page_title", "Trang chủ")}>
      <div className="transition-content w-full px-(--margin-x) pt-5 lg:pt-6">
        {isAdmin ? (
          <AdminDashboard />
        ) : (
          <div className="space-y-5">
            <div>
              <h2 className="dark:text-dark-100 text-xl font-semibold text-gray-800">
                {t("dashboard.welcome.greeting", "Xin chào, {{name}}", {
                  name: user?.fullname || "",
                })}
              </h2>
              <p className="dark:text-dark-300 text-sm text-gray-500">
                {t("dashboard.quick_access", "Truy cập nhanh")}
              </p>
            </div>
            {quickLinks ? (
              <QuickLinks links={quickLinks} />
            ) : (
              <div className="dark:text-dark-200 flex h-48 items-center justify-center text-center text-gray-500">
                {t(
                  "dashboard.role_wip",
                  "Dashboard cho vai trò này đang được phát triển",
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Page>
  );
}
