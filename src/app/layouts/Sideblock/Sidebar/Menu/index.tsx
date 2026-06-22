// Import Dependencies
import { useLocation } from "react-router";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import SimpleBar from "simplebar-react";

// Local Imports
import { Group } from "./Group";
import { useDidUpdate } from "@/hooks";
import { navigation } from "@/app/navigation";
import { Accordion } from "@/components/ui";
import { isRouteActive } from "@/utils/isRouteActive";
import { type NavigationTree } from "@/@types/navigation";
import { useAuthStore } from "@/stores/authStore";
import { ROLE, hasRole } from "@/constants/roles";

// ----------------------------------------------------------------------

export function Menu() {
  const { pathname } = useLocation();
  const ref = useRef<HTMLDivElement | null>(null);
  const user = useAuthStore((s) => s.user);

  // Lọc menu theo vai trò:
  // - Mục "super_admin" CHỈ hiện cho super_admin.
  // - super_admin là admin nền tảng (không vận hành cấp trường) → CHỈ thấy
  //   Trang chủ + Quản lý Hệ thống SaaS; ẩn toàn bộ nghiệp vụ cấp trường.
  const filteredNavigation = useMemo<NavigationTree[]>(() => {
    const isSuperAdmin = hasRole(user?.roles, ROLE.SUPER_ADMIN);
    const SUPER_ADMIN_MENU_IDS = new Set(["dashboards.home", "super_admin"]);
    const pruneChilds = (childs?: NavigationTree[]): NavigationTree[] | undefined =>
      childs
        ?.filter((child) => {
          if (child.id === "super_admin") return isSuperAdmin;
          if (isSuperAdmin) return SUPER_ADMIN_MENU_IDS.has(child.id);
          return true;
        })
        .map((child) => ({ ...child, childs: pruneChilds(child.childs) }));

    return navigation.map((root) => ({
      ...root,
      childs: pruneChilds(root.childs),
    }));
  }, [user?.roles]);

  const activeGroup = filteredNavigation.find((item) => {
    if (item.path && isRouteActive(item.path, pathname)) return true;

    if (item.childs) {
      return item.childs.some(
        (child) => child.path && isRouteActive(child.path, pathname),
      );
    }

    return false;
  });

  const activeCollapsible = activeGroup?.childs?.find((item) => {
    if (item.type === "collapse" && item.childs) {
      return item.childs.some(
        (child) => child.path && isRouteActive(child.path, pathname),
      );
    }
    return false;
  });

  const [expanded, setExpanded] = useState<string | null>(
    activeCollapsible?.path || null,
  );

  useDidUpdate(() => {
    const newActiveCollapsible = activeGroup?.childs?.find((item) => {
      if (item.type === "collapse" && item.childs) {
        return item.childs.some(
          (child) => child.path && isRouteActive(child.path, pathname),
        );
      }
      return false;
    });

    if (newActiveCollapsible?.path !== expanded) {
      setExpanded(newActiveCollapsible?.path || null);
    }
  }, [pathname]);

  useLayoutEffect(() => {
    const activeItem = ref.current?.querySelector("[data-menu-active=true]");
    activeItem?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <SimpleBar
      scrollableNodeProps={{ ref }}
      className="h-full overflow-x-hidden pb-6"
    >
      <Accordion value={expanded} onChange={setExpanded} className="space-y-1">
        {filteredNavigation.map((nav) => (
          <Group key={nav.id} data={nav} />
        ))}
      </Accordion>
    </SimpleBar>
  );
}
