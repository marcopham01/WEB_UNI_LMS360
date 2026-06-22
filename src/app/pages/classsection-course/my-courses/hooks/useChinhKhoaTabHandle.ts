import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  courseSectionApi,
  type CourseSectionListItem,
} from "@/apis/modules/course_sections";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { useAuthStore } from "@/stores/authStore";

const lecturerApi = createCrudApi("lecturers");

function extractList(res: unknown): Array<Record<string, unknown>> {
  const r = res as
    | { data?: { items?: unknown[]; list?: unknown[] }; items?: unknown[] }
    | undefined;
  const root = (r?.data ?? r ?? {}) as {
    items?: unknown[];
    list?: unknown[];
  };
  const arr = root.items ?? root.list ?? [];
  return (Array.isArray(arr) ? arr : []) as Array<Record<string, unknown>>;
}

/**
 * Tab "Chương trình chính khoá" giờ đọc `course_sections` (mô hình lớp học phần,
 * theo quyết định D-A) thay vì h5p_course rời.
 *
 * - Nếu user là Giảng viên (role `teacher`): chỉ liệt kê lớp học phần do chính
 *   họ phụ trách → cần map `user.id` → `lecturer_id` qua danh sách giảng viên.
 * - Nếu user là admin/khoa (role `school`): không lọc theo giảng viên.
 *
 * Lọc theo học kỳ: nhận `semesterId` (optional). Khi undefined → KHÔNG gửi
 * `semester_id` (hiển thị mọi học kỳ — mặc định an toàn, không lọc trống).
 */
const useChinhKhoaTabHandle = (semesterId?: number) => {
  const user = useAuthStore((s) => s.user);
  const isTeacher = useAuthStore((s) => s.isAccountTeacher());

  // Map current user → lecturer entity (chỉ cần khi user là giảng viên).
  const { data: lecturersRes, isLoading: lecturersLoading } = useQuery({
    queryKey: ["lecturers", "for-my-courses"],
    queryFn: () => lecturerApi.list({ per_page: -1 }),
    enabled: isTeacher && !!user?.id,
  });

  // Đang trong quá trình resolve lecturer (danh sách GV chưa load xong).
  const lecturerResolving = isTeacher && !!user?.id && lecturersLoading;

  const lecturerId = useMemo<number | undefined>(() => {
    if (!isTeacher || !user?.id) return undefined;
    const match = extractList(lecturersRes).find(
      (l) => Number(l.user_id) === Number(user.id),
    );
    return match ? Number(match.id) : undefined;
  }, [isTeacher, user?.id, lecturersRes]);

  // Đợi resolve xong lecturer_id trước khi gọi list (tránh fetch toàn trường
  // rồi lại fetch lần 2 khi đã có lecturer_id).
  const sectionsEnabled =
    !isTeacher || (!!user?.id && lecturerId !== undefined);

  const sectionsQuery = useQuery<CourseSectionListItem[]>({
    queryKey: ["course_sections", "chinh_khoa", { lecturerId, semesterId }],
    queryFn: () =>
      courseSectionApi.listSections({
        lecturer_id: lecturerId,
        semester_id: semesterId,
        per_page: -1,
      }),
    enabled: sectionsEnabled,
  });

  return {
    sections: sectionsQuery.data ?? [],
    // Loading khi: (a) đang resolve lecturer, hoặc (b) đã đủ điều kiện và section
    // đang tải. GV không khớp lecturer (lecturerId undefined sau khi load xong)
    // → KHÔNG loading nữa → hiển thị empty (tránh spinner vĩnh viễn).
    isLoading: lecturerResolving || (sectionsEnabled && sectionsQuery.isLoading),
    refetch: sectionsQuery.refetch,
  };
};

export default useChinhKhoaTabHandle;
