import { Outlet, useLocation } from "react-router";

import Error403 from "@/app/pages/errors/403";
import { useAuthStore } from "@/stores/authStore";

// ----------------------------------------------------------------------

/**
 * RouteRoleGuard — chặn truy cập theo vai trò ở tầng route (giữ nguyên layout/sidebar).
 *
 * super_admin (SaaS platform admin, school_id=0) KHÔNG vận hành nghiệp vụ cấp
 * trường; chỉ được vào các trang nền tảng dưới đây. Vào trực tiếp link khác →
 * hiển thị trang 403 (thay vì kẹt loading + spam toast 403 từ API cấp trường).
 *
 * Menu cũng ẩn các mục này cho super_admin (xem Sidebar/Menu) — guard là lớp
 * bảo vệ khi người dùng gõ thẳng URL.
 */
const SUPER_ADMIN_ALLOWED_PREFIXES = [
  "/dashboards/home",
  "/super-admin",
  "/settings",
];

export default function RouteRoleGuard() {
  const { pathname } = useLocation();
  const isSuperAdmin = useAuthStore((s) => s.isAccountSuperAdmin());

  if (isSuperAdmin) {
    const allowed = SUPER_ADMIN_ALLOWED_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    );
    if (!allowed) return <Error403 />;
  }

  return <Outlet />;
}
