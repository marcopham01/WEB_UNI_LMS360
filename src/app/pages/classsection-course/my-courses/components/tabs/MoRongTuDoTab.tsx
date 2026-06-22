import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "@heroicons/react/20/solid";

import CoursesApi from "@/apis/modules/courses";
import { UniButton } from "@/components/shared/UniButton";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { EmptyState } from "@/components/shared/entity/EmptyState";

import { Course } from "../../type";
import CourseItem from "../ui/CourseItem";
import AddCourseModal, { AddCourseModalRef } from "../ui/AddCourseModal";

/**
 * Tab "Chương trình mở rộng tự do" — vẫn quản lý h5p_course RỜI (mô hình cũ),
 * KHÔNG gắn với lớp học phần. Đây là nơi DUY NHẤT còn nút "Thêm khoá học mới"
 * (theo quyết định D-A/D-B: luồng chính khoá không tạo khoá rời nữa).
 */
const MoRongTuDoTab = () => {
  const { t } = useTranslation();
  const addCourseModalRef = useRef<AddCourseModalRef>(null);

  const { data, isLoading, refetch } = useQuery<Course[]>({
    queryKey: ["h5p_courses", "mo_rong_tu_do"],
    queryFn: async () => {
      const response = await CoursesApi.getCourses({
        page_id: 1,
        per_page: -1,
      });
      const list = response?.data?.h5p_courses ?? [];
      // BE `GET /h5p/courses` KHÔNG hỗ trợ filter `program_type`; nó trả CẢ
      // khoá rời ("mở rộng tự do") LẪN shadow course của lớp chính khoá (cùng
      // user_id). Phân biệt qua discriminator của model H5pCourse:
      // `bridge_subject_id` (D-B) / `course_section_id` (legacy) — shadow course
      // có MỘT trong hai khác null; khoá rời thì cả hai đều null/omitted.
      // → Lọc client-side, chỉ giữ khoá rời để không lẫn shadow.
      const standaloneOnly = list.filter(
        (course: {
          bridge_subject_id?: number | null;
          course_section_id?: number | null;
        }) =>
          (course.bridge_subject_id ?? null) === null &&
          (course.course_section_id ?? null) === null,
      );
      return standaloneOnly.map(
        (course: {
          id: string;
          title: string;
          user_id?: number;
          username?: string;
          created_at: string;
        }) =>
          ({
            course_id: course.id as unknown as number,
            course_name: course.title,
            course_code: "",
            program_type: "mo_rong_tu_do",
            created_by: course.user_id,
            created_by_name: course.username,
            created_at: course.created_at,
          }) as Course,
      );
    },
  });

  const courses = data ?? [];

  const handleAddNewCourse = () => {
    addCourseModalRef.current?.showModal("mo_rong_tu_do");
  };

  return (
    <div className="px-6 pb-6">
      <TableToolbar
        actions={
          <UniButton
            variant="outline"
            icon={<PlusIcon className="size-4" />}
            onClick={handleAddNewCourse}
          >
            {t("classsection_course.my_courses.add_new_course")}
          </UniButton>
        }
      />

      {isLoading ? (
        <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />
      ) : courses.length === 0 ? (
        <EmptyState
          text={t(
            "classsection_course.my_courses.no_courses",
            "Chưa có khoá học mở rộng nào",
          )}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => (
            <CourseItem key={course.course_id} course={course} />
          ))}
        </div>
      )}

      <AddCourseModal ref={addCourseModalRef} onSuccess={() => refetch()} />
    </div>
  );
};

export default MoRongTuDoTab;
