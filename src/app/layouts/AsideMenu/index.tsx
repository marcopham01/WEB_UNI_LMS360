import { Outlet, Link } from "react-router";
import clsx from "clsx";
import { useDispatch } from "react-redux";
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from "@heroicons/react/24/outline";

import { AsideNav } from "@/components/shared/aside-menu/AsideNav";
import { MenuSearch } from "@/components/shared/mega-menu";
import { AppFooter } from "@/components/shared/AppFooter";
import { Profile } from "@/app/layouts/Sideblock/Profile";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { Notifications } from "@/components/template/Notifications";
import { SwitchMode } from "@/components/template/SwitchMode";
import { CourseSelector } from "@/components/shared/select/CourseSelector";
import { useThemeContext } from "@/app/contexts/theme/context";
import { useLocalStorage } from "@/hooks";
import {
  selectCourses,
  selectSelectedCourseId,
  useAppSelector,
} from "@/stores/redux";
import { setSelectedCourseId } from "@/stores/redux/modules/common";

export default function AsideMenuLayout() {
  const { cardSkin } = useThemeContext();
  const dispatch = useDispatch();
  const courses = useAppSelector(selectCourses);
  const selectedCourseId = useAppSelector(selectSelectedCourseId);
  const [collapsed, setCollapsed] = useLocalStorage<boolean>("aside-collapsed", false);

  return (
    <div className="dark:bg-dark-900 flex min-h-screen bg-gray-50">
      {/* Left aside — main menu only; submenu shows on hover */}
      <aside
        className={clsx(
          "dark:border-dark-600 dark:bg-dark-750 sticky top-0 z-30 flex h-screen shrink-0 flex-col border-r border-gray-200 bg-white transition-[width] duration-200",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <Link
          to="/"
          className={clsx(
            "dark:border-dark-600 flex h-[56px] shrink-0 items-center border-b border-gray-100 transition-all duration-200",
            collapsed ? "justify-center" : "gap-3 px-4",
          )}
        >
          {/* Icon mark */}
          <div className="bg-primary-600 flex size-8 shrink-0 items-center justify-center rounded-lg shadow-sm">
            <span className="text-[13px] font-extrabold leading-none tracking-tight text-white">
              U
            </span>
          </div>

          {/* Brand text — hidden when collapsed */}
          {!collapsed && (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-primary-600 dark:text-primary-400 text-[15px] font-extrabold leading-none tracking-tight">
                UNI<span className="text-gray-800 dark:text-dark-100">360</span>
              </span>
              <span className="text-[9.5px] font-medium leading-none tracking-[0.12em] text-gray-400 uppercase dark:text-dark-500">
                LMS Cao đẳng · Đại học
              </span>
            </div>
          )}
        </Link>
        {/* overflow-visible so the hover flyout submenu can escape to the right */}
        <div className="flex-1">
          <AsideNav collapsed={collapsed} />
        </div>

        {/* Collapse / expand toggle pinned to the bottom of the aside */}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
          title={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
          className={clsx(
            "dark:border-dark-600 dark:text-dark-200 dark:hover:bg-dark-600 mt-auto flex h-11 shrink-0 items-center gap-2.5 border-t border-gray-100 text-[13px] font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900",
            collapsed ? "justify-center px-0" : "px-4",
          )}
        >
          {collapsed ? (
            <ChevronDoubleRightIcon className="size-5 shrink-0" />
          ) : (
            <>
              <ChevronDoubleLeftIcon className="size-5 shrink-0" />
              <span>Thu gọn</span>
            </>
          )}
        </button>
      </aside>

      {/* Right column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={clsx(
            "dark:border-dark-600 sticky top-0 z-20 grid h-[56px] grid-cols-[1fr_minmax(0,28rem)_1fr] items-center border-b border-gray-200 bg-white/85 px-4 backdrop-blur-sm backdrop-saturate-150",
            cardSkin === "bordered" ? "dark:bg-dark-900/85" : "dark:bg-dark-700/85",
          )}
        >
          {/* Left — empty spacer keeps search truly centered */}
          <div />

          {/* Center — search */}
          <div className="px-2">
            <MenuSearch />
          </div>

          {/* Right — toolbar */}
          <div className="flex items-center justify-end gap-1.5">
            <Notifications />
            <CourseSelector
              courses={courses}
              selectedCourseId={selectedCourseId ?? undefined}
              onCourseChange={(id) => dispatch(setSelectedCourseId(id))}
              className="hidden w-64 md:block"
            />
            <SwitchMode />
            <LanguageSelector />
            <Profile />
          </div>
        </header>

        <main className="flex-1 px-(--margin-x) py-6">
          <Outlet />
        </main>

        <AppFooter />
      </div>
    </div>
  );
}
