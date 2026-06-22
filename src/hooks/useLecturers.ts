import { useQuery } from "@tanstack/react-query";
import LecturersApi from "@/apis/modules/lecturers";

interface UseLecturersOptions {
  pageId?: number;
  perPage?: number;
  courseId?: string;
  enabled?: boolean;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
}

export const useLecturers = (options: UseLecturersOptions = {}) => {
  const {
    pageId = 1,
    perPage = 100,
    courseId,
    enabled = true,
    staleTime = 5 * 60 * 1000,
    refetchOnWindowFocus = false,
  } = options;

  return useQuery({
    queryKey: ["lecturers", courseId, pageId, perPage],
    queryFn: () =>
      LecturersApi.fetchLecturers({
        pageId,
        perPage,
        ...(courseId && { course_id: courseId }),
      }),
    enabled,
    staleTime,
    refetchOnWindowFocus,
  });
};

interface UseLectureOptions {
  enabled?: boolean;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
}

export const useLecture = (
  id?: number | string,
  options: UseLectureOptions = {},
) => {
  const {
    enabled = true,
    staleTime = 5 * 60 * 1000,
    refetchOnWindowFocus = false,
  } = options;

  return useQuery({
    queryKey: ["lecturer", id],
    queryFn: () => {
      if (!id) throw new Error("Lecturer ID is required");
      const numericId = Number(id);
      return LecturersApi.fetchLecturerById(numericId);
    },
    enabled: enabled && !!id,
    staleTime,
    refetchOnWindowFocus,
  });
};

export const useHeadOfDepartments = (courseId?: string) => {
  const {
    data: lecturersResponse,
    isLoading,
    error,
    refetch,
  } = useLecturers({
    courseId,
    perPage: -1,
  });

  const headOfDepartments =
    lecturersResponse?.data.lecturers.filter(
      (lecturer: any) => lecturer.position === "Trưởng khoa",
    ) || [];

  return {
    data: headOfDepartments,
    isLoading,
    error,
    refetch,
  };
};
