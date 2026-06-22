import { ItemsResponse } from "@/apis/types";

export interface Faculty {
  id: number;
  title: string;
  code: string;
  course_id: number;
  status: string;
  created_at: string;
  updated_at: string;
  email: string;
  // office_location: string;
  major_related: string;
  subject_related: string;
  is_active: boolean;
  note: string;
  dean_user_id: number;
  // Thêm các field có thể cần thiết
  description?: string;
  logo?: string;
  phone?: string;
  established_date?: string;
  school_id?: number;
  created_by?: string;
}

export interface FacultiesListResponse {
  data: ItemsResponse<Faculty>;
}

export interface FacultyDetailResponse {
  data: {
    faculty: Faculty;
    status: string;
  };
}

export interface FacultiesFilters {
  title: string;
  code: string;
  course_id: string;
}

export interface FacultiesPagination {
  pageId: number;
  perPage: number;
  total: number;
}

export interface FacultiesState {
  list: Faculty[];
  byId: Record<number, Faculty>;
  isLoadingList: boolean;
  isLoadingDetail: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  errorList: string | null;
  errorDetail: string | null;
  errorCreate: string | null;
  errorUpdate: string | null;
  filters: FacultiesFilters;
  pagination: FacultiesPagination;
}

export interface CreateFacultyBody {
  title: string;
  code: string;
  description?: string;
  is_active: boolean;
  logo?: string;
  note?: string;
  dean_user_id?: number;
  established_date: string; // DD-MM-YYYY
  email?: string;
  phone?: string;
  // office_location?: string;
  major_related?: string;
  subject_related?: string;
}

export interface CreateFacultyResponse {
  data: {
    faculty: Faculty;
    status: string;
  };
}
export interface UpdateFacultyBody {
  title?: string;
  code?: string;
  description?: string;
  is_active?: boolean;
  logo?: string;
  note?: string;
  dean_user_id?: number;
  established_date?: string; // DD-MM-YYYY
  email?: string;
  phone?: string;
  // office_location?: string;
  major_related?: string;
  subject_related?: string;
}

export interface UpdateFacultyResponse {
  data: {
    faculty: Faculty;
    status: string;
  };
}

export interface DeleteFacultyResponse {
  data: {
    status: string;
    message?: string;
  };
}