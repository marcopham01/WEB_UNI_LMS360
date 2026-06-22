import { Outlet, Link } from "react-router";
import clsx from "clsx";
import { useDispatch } from "react-redux";

import Logo from "@/assets/newlogo.svg?react";
import { MegaMenuBar, MenuSearch } from "@/components/shared/mega-menu";
import { AppFooter } from "@/components/shared/AppFooter";
import { Profile } from "@/app/layouts/Sideblock/Profile";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { Notifications } from "@/components/template/Notifications";
import { SwitchMode } from "@/components/template/SwitchMode";
import { CourseSelector } from "@/components/shared/select/CourseSelector";
import { useThemeContext } from "@/app/contexts/theme/context";
import {
  selectCourses,
  selectSelectedCourseId,
  useAppSelector,
} from "@/stores/redux";
import { setSelectedCourseId } from "@/stores/redux/modules/common";

export default function MegaMenuLayout() {
  const { cardSkin } = useThemeContext();
  const dispatch = useDispatch();
  const courses = useAppSelector(selectCourses);
  const selectedCourseId = useAppSelector(selectSelectedCourseId);

  return (
    <div className="dark:bg-dark-900 flex min-h-screen flex-col bg-gray-50">
      <header
        className={clsx(
          "dark:border-dark-600 sticky top-0 z-30 border-b border-gray-200 bg-white/85 backdrop-blur-sm backdrop-saturate-150",
          cardSkin === "bordered" ? "dark:bg-dark-900/85" : "dark:bg-dark-700/85",
        )}
      >
        {/* Row 1: logo · search · account controls */}
        <div className="flex h-[52px] items-center gap-3 px-(--margin-x)">
          <Link to="/" className="flex shrink-0 items-center">
            <Logo className="text-primary-600 dark:text-primary-400 h-7 w-auto" />
          </Link>

          <div className="flex flex-1 justify-center px-2">
            <MenuSearch />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Notifications />
            <CourseSelector
              courses={courses}
              selectedCourseId={selectedCourseId ?? undefined}
              onCourseChange={(id) => dispatch(setSelectedCourseId(id))}
              className="hidden w-fit md:block"
            />
            <SwitchMode />
            <LanguageSelector />
            <Profile />
          </div>
        </div>

        {/* Row 2: horizontal mega menu */}
        <div className="dark:border-dark-700 border-t border-gray-100 px-(--margin-x)">
          <div className="py-1">
            <MegaMenuBar />
          </div>
        </div>
      </header>

      <main className="flex-1 px-(--margin-x) py-6">
        <Outlet />
      </main>

      <AppFooter />
    </div>
  );
}
