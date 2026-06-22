export interface Course {
  id: number;
  name: string;
  description: string;
  published: number;
}

export interface CoursesResponse {
  data: {
    edu_courses: Course[];
    status: string;
  };
}

export interface CourseState {
  courses: Course[];
  selectedCourseId: number | null;
  isLoading: boolean;
  error: string | null;
  retryCount: number;
  hasExhaustedRetries: boolean;
  pagination: {
    pageId: number;
    perPage: number;
    total: number;
  };
}
