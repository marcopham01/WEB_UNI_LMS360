import { CreateCourseRequest, CourseViewType } from "@/apis/modules/courses";
import { CourseSectionListItem } from "@/apis/modules/course_sections";

/** Khoá học rời (h5p_course) — chỉ dùng ở tab "Chương trình mở rộng tự do". */
export type Course = CourseViewType;

/** Lớp học phần (course_section) — nguồn cho tab "Chương trình chính khoá" (D-A). */
export type CourseSectionCard = CourseSectionListItem;

export type AddCourseModalFormData = CreateCourseRequest;
