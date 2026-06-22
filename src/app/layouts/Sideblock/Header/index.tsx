// Import Dependencies
import clsx from "clsx";

// Local Imports
import { useDispatch } from "react-redux";
import { Profile } from "../Profile";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { Notifications } from "@/components/template/Notifications";
import { SidebarToggleBtn } from "@/components/shared/SidebarToggleBtn";
import { useThemeContext } from "@/app/contexts/theme/context";
import { SwitchMode } from "@/components/template/SwitchMode";
import {
  selectCourses,
  selectSelectedCourseId,
  useAppSelector,
} from "@/stores/redux";
import { setSelectedCourseId } from "@/stores/redux/modules/common";
import { CourseSelector } from "@/components/shared/select/CourseSelector";

// ----------------------------------------------------------------------

export function Header() {
  const { cardSkin } = useThemeContext();
  const dispatch = useDispatch();

  const courses = useAppSelector(selectCourses);
  const selectedCourseId = useAppSelector(selectSelectedCourseId);

  return (
    <header
      className={clsx(
        "app-header transition-content dark:border-dark-600 sticky top-0 z-20 flex h-[65px] items-center gap-1 border-b border-gray-200 bg-white/80 px-(--margin-x) backdrop-blur-sm backdrop-saturate-150 max-sm:justify-between",
        cardSkin === "bordered" ? "dark:bg-dark-900/80" : "dark:bg-dark-700/80",
      )}
    >
      <div className="contents xl:hidden">
        <SidebarToggleBtn />
      </div>

      <div className="flex items-center gap-2 sm:flex-1">
        <div className="flex-1" />
        <Notifications />
        <CourseSelector
          courses={courses}
          selectedCourseId={selectedCourseId ?? undefined}
          onCourseChange={(id) => dispatch(setSelectedCourseId(id))}
          className="w-fit"
        />
        <SwitchMode />
        <LanguageSelector />
        <Profile />
      </div>
    </header>
  );
}
