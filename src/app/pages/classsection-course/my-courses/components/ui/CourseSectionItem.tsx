import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { courseSectionApi } from "@/apis/modules/course_sections";
import { CourseSectionCard } from "../../type";

import TeacherIcon from "@/assets/svgs/teacher-icon.tsx";

type CourseSectionItemProps = {
  section: CourseSectionCard;
};

/**
 * Card của một LỚP HỌC PHẦN (course_section). Khi bấm vào, KHÔNG điều hướng
 * thẳng bằng id lớp; thay vào đó gọi bridge `materials` để resolve-or-create
 * shadow H5P course (course_id cấp Học phần dùng chung) rồi mở trang soạn giảng.
 * Theo mẫu academic-ops/course-sections.
 */
const CourseSectionItem = ({ section }: CourseSectionItemProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [resolving, setResolving] = useState(false);

  const title = section.subject_name || section.code;

  const handleClick = async () => {
    if (resolving) return;
    setResolving(true);
    try {
      const materials = await courseSectionApi.getMaterials(section.id);
      navigate(`/course-structure/${materials.course_id}/detail`);
    } catch {
      // ApiService đã tự toast lỗi backend.
    } finally {
      setResolving(false);
    }
  };

  return (
    <div
      className={`min-w-[330px] overflow-hidden rounded-lg bg-white shadow-md transition-shadow hover:shadow-lg ${
        resolving ? "cursor-wait opacity-60" : "cursor-pointer"
      }`}
      onClick={handleClick}
      aria-busy={resolving}
    >
      {/* Image Section */}
      <div className="relative h-48 w-full overflow-hidden">
        <div className="from-primary-100 to-primary-300 flex h-full w-full items-center justify-center bg-gradient-to-br">
          <div className="text-primary-600 text-4xl font-bold">
            {title.charAt(0).toUpperCase()}
          </div>
        </div>
        {resolving && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <span className="text-primary-600 text-sm font-medium">
              {t("classsection_course.my_courses.opening_materials")}
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="relative p-4">
        {/* Tên Học phần */}
        <div className="text-primary-600 mb-2 text-xl font-bold">{title}</div>

        {/* Mã lớp */}
        <div className="text-primary-600 mb-2 font-medium">
          {t("classsection_course.my_courses.class_code")}: {section.code}
        </div>

        {/* Sĩ số */}
        <div className="mb-2 text-gray-900">
          {t("classsection_course.my_courses.enrolled")}:{" "}
          {section.enrolled_count ?? 0}
          {section.max_capacity ? ` / ${section.max_capacity}` : ""}
        </div>

        {/* Giảng viên */}
        <div className="mb-2 flex items-center gap-2">
          <TeacherIcon width={20} height={20} fill="var(--color-primary-600)" />
          <span className="text-gray-900">
            {t("classsection_course.my_courses.lecturer")}:{" "}
            {section.lecturer_name || "---"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CourseSectionItem;
