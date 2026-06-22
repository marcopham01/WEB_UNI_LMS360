/**
 * Vai trò người dùng (role) cho hệ thống LMS360 — dùng cho khối **Cao đẳng & Đại học**.
 *
 * Giá trị string KHỚP với key trong `user.roles` (map key->bool) và JWT do backend trả.
 * Backend keys gốc: admin, school, teacher, student, exam_uploader, exam_approver, pgd, sgd, admin_pgd.
 *
 * Hiện tại UI chỉ kích hoạt vai trò ADMIN (xem `ACTIVE_ROLES`). Các vai trò còn lại được
 * khai báo sẵn để bật dần — chỉnh `ACTIVE_ROLES` + thêm dashboard/quyền tương ứng.
 */
export const ROLE = {
  // —— Đang dùng ——
  SUPER_ADMIN: "super_admin", // Quản trị hệ thống SaaS (xuyên tenant, school_id=0)
  ADMIN: "admin", // Quản trị hệ thống
  SCHOOL_ADMIN: "school", // Quản trị trường (admin trường) — vai trò admin chính của UI hiện tại

  // —— Vai trò khối CĐ/ĐH (kích hoạt dần) ——
  ACADEMIC_AFFAIRS: "academic_affairs", // Phòng Đào tạo
  EXAM_DEPT: "exam_dept", // Phòng Khảo thí & ĐBCL
  STUDENT_AFFAIRS: "student_affairs", // Phòng Công tác Sinh viên
  FACULTY_HEAD: "faculty_head", // Trưởng Khoa / Bộ môn
  LECTURER: "teacher", // Giảng viên (backend key: "teacher")
  STUDENT: "student", // Sinh viên

  // —— Legacy (hệ thi/K-12) — giữ tương thích backend, ít dùng cho khối ĐH ——
  EXAM_UPLOADER: "exam_uploader",
  EXAM_APPROVER: "exam_approver",
  PGD: "pgd", // Phòng Giáo dục
  SGD: "sgd", // Sở Giáo dục
  ADMIN_PGD: "admin_pgd",
} as const;

export type RoleKey = (typeof ROLE)[keyof typeof ROLE];

/** Vai trò đang được kích hoạt cho UI hiện tại. Mở rộng dần khi làm dashboard/quyền cho role mới. */
export const ACTIVE_ROLES: RoleKey[] = [ROLE.ADMIN, ROLE.SCHOOL_ADMIN];

/** Nhãn hiển thị tiếng Việt — đã chỉnh theo thuật ngữ khối Cao đẳng/Đại học. */
export const ROLE_LABEL_VI: Record<RoleKey, string> = {
  [ROLE.SUPER_ADMIN]: "Quản trị hệ thống SaaS",
  [ROLE.ADMIN]: "Quản trị hệ thống",
  [ROLE.SCHOOL_ADMIN]: "Quản trị trường",
  [ROLE.ACADEMIC_AFFAIRS]: "Phòng Đào tạo",
  [ROLE.EXAM_DEPT]: "Phòng Khảo thí & ĐBCL",
  [ROLE.STUDENT_AFFAIRS]: "Phòng Công tác Sinh viên",
  [ROLE.FACULTY_HEAD]: "Trưởng Khoa / Bộ môn",
  [ROLE.LECTURER]: "Giảng viên",
  [ROLE.STUDENT]: "Sinh viên",
  [ROLE.EXAM_UPLOADER]: "Người upload đề",
  [ROLE.EXAM_APPROVER]: "Người duyệt đề",
  [ROLE.PGD]: "Phòng Giáo dục",
  [ROLE.SGD]: "Sở Giáo dục",
  [ROLE.ADMIN_PGD]: "Admin Phòng Giáo dục",
};

/** Nhãn tiếng Anh. */
export const ROLE_LABEL_EN: Record<RoleKey, string> = {
  [ROLE.SUPER_ADMIN]: "SaaS System Administrator",
  [ROLE.ADMIN]: "System Administrator",
  [ROLE.SCHOOL_ADMIN]: "School Administrator",
  [ROLE.ACADEMIC_AFFAIRS]: "Academic Affairs Office",
  [ROLE.EXAM_DEPT]: "Examination & QA Office",
  [ROLE.STUDENT_AFFAIRS]: "Student Affairs Office",
  [ROLE.FACULTY_HEAD]: "Faculty / Department Head",
  [ROLE.LECTURER]: "Lecturer",
  [ROLE.STUDENT]: "Student",
  [ROLE.EXAM_UPLOADER]: "Exam Uploader",
  [ROLE.EXAM_APPROVER]: "Exam Approver",
  [ROLE.PGD]: "District Education Office",
  [ROLE.SGD]: "Provincial Education Dept.",
  [ROLE.ADMIN_PGD]: "District Office Admin",
};

/** user.roles là map key->bool. Kiểm tra user có 1 role cụ thể. */
export function hasRole(
  roles: Partial<Record<RoleKey, boolean>> | undefined | null,
  role: RoleKey,
): boolean {
  return !!roles?.[role];
}

/** Kiểm tra user có BẤT KỲ role nào trong danh sách. */
export function hasAnyRole(
  roles: Partial<Record<RoleKey, boolean>> | undefined | null,
  list: RoleKey[],
): boolean {
  return list.some((r) => !!roles?.[r]);
}

/** Là admin (quản trị hệ thống hoặc quản trị trường). */
export function isAdminRole(
  roles: Partial<Record<RoleKey, boolean>> | undefined | null,
): boolean {
  return hasAnyRole(roles, [ROLE.ADMIN, ROLE.SCHOOL_ADMIN]);
}
