import { useMemo } from "react";

import { AsideMenuItem } from "./AsideMenuItem";
import { navigation } from "@/app/navigation";
import { buildMegaItems } from "@/app/navigation/buildMegaMenu";
import { useMenuAim } from "@/hooks";
import { useAuthStore } from "@/stores/authStore";
import { ROLE, hasRole } from "@/constants/roles";

// super_admin (SaaS platform admin) chỉ thấy Trang chủ + Quản lý Hệ thống SaaS;
// các mục nghiệp vụ cấp trường bị ẩn. Mục "super_admin" chỉ hiện cho super_admin.
const SUPER_ADMIN_MENU_IDS = new Set(["dashboards.home", "super_admin"]);

/**
 * Vertical main-menu list for the left aside. Shows only top-level items; each
 * item reveals its submenu as a flyout to the right. Submenu open/close is
 * driven by {@link useMenuAim} so diagonal cursor moves toward an open submenu
 * don't accidentally switch to the sibling items they pass over.
 */
export function AsideNav({ collapsed }: { collapsed: boolean }) {
  const user = useAuthStore((s) => s.user);
  const items = useMemo(() => {
    const isSuperAdmin = hasRole(user?.roles, ROLE.SUPER_ADMIN);
    return buildMegaItems(navigation).filter((item) => {
      if (item.id === "super_admin") return isSuperAdmin;
      if (isSuperAdmin) return SUPER_ADMIN_MENU_IDS.has(item.id);
      return true;
    });
  }, [user?.roles]);
  const aim = useMenuAim();

  return (
    <nav
      className="flex flex-col gap-1 px-2 py-2"
      onMouseMove={aim.navProps.onMouseMove}
      onMouseLeave={aim.navProps.onMouseLeave}
    >
      {items.map((item) => (
        <AsideMenuItem
          key={item.id}
          item={item}
          collapsed={collapsed}
          isOpen={aim.openId === item.id}
          onItemEnter={aim.onItemEnter}
          onSubmenuEnter={aim.onSubmenuEnter}
          registerSubmenu={aim.registerSubmenu}
          onNavigate={aim.closeNow}
        />
      ))}
    </nav>
  );
}
