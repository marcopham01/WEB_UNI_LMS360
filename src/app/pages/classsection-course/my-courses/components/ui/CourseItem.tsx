import React from "react";
import { Course } from "../../type";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";
import { formatDate } from "@/utils/formatDate";

import TeacherIcon from "@/assets/svgs/teacher-icon.tsx";

type CourseItemProps = {
  course: Course;
};

const CourseItem = ({ course }: CourseItemProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // Build breadcrumb path
  const breadcrumbParts = [
    course.faculty_name,
    course.department_name,
    course.subject_name,
  ].filter(Boolean);

  const breadcrumbText =
    breadcrumbParts.length > 0 ? breadcrumbParts.join(" > ") : "";

  const handleClick = () => {
    navigate(`/course-structure/${course.course_id}`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className="group dark:border-dark-600 dark:bg-dark-700 flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4BD9E]"
    >
      {/* Image Section */}
      <div className="relative aspect-video w-full overflow-hidden">
        {course.avatar ? (
          <img
            src={course.avatar}
            alt={course.course_name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="from-primary-100 to-primary-300 flex h-full w-full items-center justify-center bg-gradient-to-br">
            <span className="text-primary-600 text-5xl font-bold">
              {course.course_name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex flex-1 flex-col p-4">
        {/* Breadcrumb */}
        {breadcrumbText && (
          <div className="mb-1 line-clamp-1 text-xs text-gray-500">
            {breadcrumbText}
          </div>
        )}

        {/* Course Title */}
        <h3 className="text-primary-600 mb-1.5 line-clamp-2 text-lg font-bold">
          {course.course_name}
        </h3>

        {/* Course Code */}
        {course.course_code && (
          <div className="text-primary-600/90 mb-3 text-sm font-medium break-all">
            {t("classsection_course.my_courses.course_code")}:{" "}
            {course.course_code}
          </div>
        )}

        {/* Meta — pinned to the bottom so cards line up regardless of title length */}
        <div className="dark:text-dark-200 mt-auto space-y-1.5 text-sm text-gray-700">
          {/* Lecturer */}
          <div className="flex items-center gap-2">
            <TeacherIcon
              width={18}
              height={18}
              fill="var(--color-primary-600)"
            />
            <span className="line-clamp-1">
              {t("classsection_course.my_courses.lecturer")}:{" "}
              {course.created_by_name}
            </span>
          </div>

          {/* Published date */}
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="text-primary-600 size-[18px] shrink-0" />
            <span>
              {t("classsection_course.my_courses.published_date")}:{" "}
              {course.created_at ? formatDate(course.created_at) : "---"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseItem;
