import { NavigationTree } from "@/@types/navigation";

/**
 * Consolidated application navigation: "Trang chủ" + the 7 academic modules.
 *
 * buildMegaMenu turns each `collapse` child into one top-level mega item (its
 * children become the dropdown column) and each `item` child into a direct
 * top-level link. So the order/grouping here IS the order/grouping of the menu.
 */

const item = (
  id: string,
  path: string,
  title: string,
  transKey: string,
): NavigationTree => ({ id, type: "item", path, title, transKey });

export const dashboards: NavigationTree = {
  id: "app_root",
  type: "root",
  path: "/dashboards",
  title: "LMS360",
  icon: "dashboards",
  childs: [
    {
      id: "dashboards.home",
      type: "item",
      path: "/dashboards/home",
      title: "Trang chủ",
      transKey: "nav.dashboards.home",
      icon: "dashboards.home",
    },

    // Quản lý Hệ thống SaaS — chỉ hiển thị cho super_admin (lọc trong Menu).
    {
      id: "super_admin",
      type: "item",
      path: "/super-admin",
      title: "Quản lý Hệ thống SaaS",
      transKey: "nav.super_admin.title",
      icon: "dashboards.super_admin",
    },

    // 1. Quản lý tổ chức & đào tạo
    {
      id: "mod.organization",
      type: "collapse",
      path: "/organization/faculties",
      title: "Quản lý Tổ chức & Đào tạo",
      transKey: "nav.dashboards.organization",
      icon: "dashboards.organization",
      childs: [
        { id: "organization.org_chart", type: "item", path: "/organization/org-chart", title: "Sơ đồ tổ chức" },
        item("organization.faculties", "/organization/faculties", "Quản lý Khoa", "nav.organization.faculties"),
        item("organization.subjects", "/organization/subjects", "Quản lý Bộ môn", "nav.organization.subjects"),
        item("organization.branches", "/organization/majors", "Quản lý Ngành", "nav.organization.branches"),
        item("academic_ops.academic_years", "/academic-ops/academic-years", "Khóa học / Niên khóa", "nav.academic_ops.academic_years"),
        item("train_ops.nominal_class", "/train-ops/nominal-class", "Lớp danh nghĩa", "nav.train_ops.nominal_class"),
      ],
    },

    // 2. Quản lý người dùng
    {
      id: "mod.users",
      type: "collapse",
      path: "/management-user/account",
      title: "Quản lý Người dùng",
      transKey: "nav.management_user.user",
      icon: "dashboards.user_management",
      childs: [
        item("management_user.account", "/management-user/account", "Tài khoản", "nav.management_user.account"),
        item("management_user.teacher", "/management-user/teacher", "Giảng viên", "nav.management_user.teacher"),
        item("management_user.student", "/management-user/student", "Sinh viên", "nav.management_user.student"),
      ],
    },

    // 3. Chương trình đào tạo
    {
      id: "mod.curriculum",
      type: "collapse",
      path: "/academic-ops/courses",
      title: "Chương trình đào tạo",
      transKey: "nav.academic_ops.group_curriculum",
      icon: "academic_ops.curriculum",
      childs: [
        item("academic_ops.courses", "/academic-ops/courses", "Môn học", "nav.academic_ops.courses"),
        item("academic_ops.subjects", "/academic-ops/subjects", "Học phần", "nav.academic_ops.subjects"),
        item("academic_ops.prerequisites", "/academic-ops/prerequisites", "Điều kiện tiên quyết", "nav.academic_ops.prerequisites"),
        item("academic_ops.program_subjects", "/academic-ops/program-subjects", "Khung chương trình", "nav.academic_ops.program_subjects"),
        item("organization.programs", "/organization/programs", "Quản lý Chương trình đào tạo", "nav.organization.programs"),
      ],
    },

    // 4. Lớp học phần
    {
      id: "mod.class_sections",
      type: "collapse",
      path: "/academic-ops/course-sections",
      title: "Lớp học phần",
      transKey: "nav.academic_ops.course_sections",
      icon: "dashboards.classsection_course",
      childs: [
        item("academic_ops.course_sections", "/academic-ops/course-sections", "Lớp học phần", "nav.academic_ops.course_sections"),
        item("classsection_course.my_courses", "/classsection-course/my-courses", "Khoá học của tôi", "nav.classsection_course.my_courses"),
      ],
    },

    // 5. Kế hoạch & tổ chức đào tạo
    {
      id: "mod.planning",
      type: "collapse",
      path: "/academic-ops/semesters",
      title: "Kế hoạch & Tổ chức ĐT",
      transKey: "nav.academic_ops.group_planning",
      icon: "academic_ops.operations",
      childs: [
        item("academic_ops.semesters", "/academic-ops/semesters", "Học kỳ", "nav.academic_ops.semesters"),
        item("academic_ops.enrollments", "/academic-ops/enrollments", "Đăng ký học phần", "nav.academic_ops.enrollments"),
      ],
    },

    // 6. Quản lý điểm
    {
      id: "mod.grading",
      type: "collapse",
      path: "/academic-ops/grade-entry",
      title: "Quản lý điểm",
      transKey: "nav.academic_ops.group_grading",
      icon: "academic_ops.grades",
      childs: [
        item("academic_ops.grade_entry", "/academic-ops/grade-entry", "Nhập điểm", "nav.academic_ops.grade_entry"),
        item("academic_ops.score_components", "/academic-ops/score-components", "Đầu điểm", "nav.academic_ops.score_components"),
        item("academic_ops.grade_scales", "/academic-ops/grade-scales", "Thang điểm", "nav.academic_ops.grade_scales"),
        item("academic_ops.grade_appeals", "/academic-ops/grade-appeals", "Phúc khảo điểm", "nav.academic_ops.grade_appeals"),
      ],
    },

    // 7. Học vụ & tiến độ
    {
      id: "mod.standing",
      type: "collapse",
      path: "/academic-ops/transcript",
      title: "Học vụ & Tiến độ",
      transKey: "nav.academic_ops.group_standing",
      icon: "academic_ops.graduation_affairs",
      childs: [
        item("academic_ops.transcript", "/academic-ops/transcript", "Bảng điểm & GPA", "nav.academic_ops.transcript"),
        item("academic_ops.academic_warnings", "/academic-ops/academic-warnings", "Cảnh báo học vụ", "nav.academic_ops.academic_warnings"),
        item("academic_ops.credit_transfers", "/academic-ops/credit-transfers", "Công nhận tín chỉ", "nav.academic_ops.credit_transfers"),
        item("academic_ops.graduation", "/academic-ops/graduation", "Xét tốt nghiệp", "nav.academic_ops.graduation"),
        item("academic_ops.program_history", "/academic-ops/program-history", "Lịch sử chuyển ngành", "nav.academic_ops.program_history"),
        item("academic_ops.conduct_scores", "/academic-ops/conduct-scores", "Điểm rèn luyện", "nav.academic_ops.conduct_scores"),
      ],
    },
  ],
};
