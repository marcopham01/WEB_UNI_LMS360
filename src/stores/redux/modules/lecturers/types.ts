export interface Lecturer {
  id: number;
  user_id: number;
  user_fullname: string;
  user_email: string;
  user_phone?: string;
  user_gender?: string;
  user_birthday?: string;
  user_address?: string;

  employee_code: string;
  position?: string;

  faculty_id: number;
  faculty_name?: string;
  faculty_code?: string;

  major_id: number;
  major_name?: string;
  major_code?: string;

  academic_title?: string;
  academic_degree?: string;

  employment_type: string;

  specialization?: string;

  hire_date?: string;
  teaching_experience?: number;

  certificates?: string;

  notes?: string;

  status: string;

  created_at: string;
  updated_at: string;
}

export interface LecturersListResponse {
  data: {
    lecturers: Lecturer[];
    pagination: {
      page: number;
      per_page: number;
      total: number;
    };
    status: string;
  };
}

export interface LecturerDetailResponse {
  data: {
    lecturer: Lecturer;
    status: string;
  };
}

export interface LecturersFilters {
  faculty_id: string;
  major_id: string;
  employment_type: string;
  status: string;
  keyword: string;
}

export interface LecturersPagination {
  pageId: number;
  perPage: number;
  total: number;
}

export interface LecturersState {
  list: Lecturer[];
  byId: Record<number, Lecturer>;
  isLoadingList: boolean;
  isLoadingDetail: boolean;
  errorList: string | null;
  errorDetail: string | null;
  filters: LecturersFilters;
  pagination: LecturersPagination;
}
