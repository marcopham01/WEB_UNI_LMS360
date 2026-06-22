import { ElementType } from "react";
import {
  HomeIcon,
  BuildingLibraryIcon,
  UsersIcon,
  Squares2X2Icon,
  RectangleStackIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentListIcon,
  AcademicCapIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  UserIcon,
  SwatchIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

/**
 * All navigation icons use Heroicons 24/outline for a single, consistent style
 * (same stroke weight). Render with `stroke-[1.5]` for uniform line thickness.
 */
export const navigationIcons: Record<string, ElementType> = {
  dashboards: Squares2X2Icon,
  settings: Cog6ToothIcon,

  // Top-level menu groups
  "dashboards.home": HomeIcon,
  "dashboards.organization": BuildingLibraryIcon,
  "dashboards.user_management": UsersIcon,
  "dashboards.train_ops": Squares2X2Icon,
  "dashboards.classsection_course": RectangleStackIcon,
  "dashboards.academic_ops": ClipboardDocumentListIcon,
  "dashboards.super_admin": ShieldCheckIcon,

  // Academic-ops modules
  "academic_ops.curriculum": BookOpenIcon,
  "academic_ops.operations": CalendarDaysIcon,
  "academic_ops.grades": ClipboardDocumentCheckIcon,
  "academic_ops.graduation_affairs": AcademicCapIcon,
  "academic_ops.student_affairs": UserGroupIcon,

  // Settings
  "settings.general": UserIcon,
  "settings.appearance": SwatchIcon,
};
