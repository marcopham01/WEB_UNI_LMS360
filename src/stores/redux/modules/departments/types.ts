import { ItemsResponse } from "@/apis/types";

export interface Department {
  id: number;
  title: string;
  code: string;
  description?: string;
  is_active: boolean;
  note?: string;
  faculty_id: number;
  department_user_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface DepartmentsParams {
  pageId?: number;
  perPage?: number;
  title?: string;
  code?: string;
  course_id?: string;
  faculty_id?: string | number;
}

export interface DepartmentListResponse {
  data: ItemsResponse<Department>;
}

export interface DepartmentDetailResponse {
  data: { department: Department };
}

export interface CreateDepartmentBody {
  title: string;
  code: string;
  description?: string;
  is_active: boolean;
  note?: string;
  faculty_id: number;
  department_user_id?: number;
}

export type UpdateDepartmentBody = CreateDepartmentBody;

export interface CreateDepartmentResponse {
  data: { department: Department };
}
export interface UpdateDepartmentResponse {
  data: { department: Department };
}
export interface DeleteDepartmentResponse {
  data: { success: boolean };
}

export interface DepartmentsState {
  list: Department[];
  byId: Record<number, Department>;
  isLoadingList: boolean;
  isLoadingDetail: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  errorList: string | null;
  errorDetail: string | null;
  errorCreate: string | null;
  errorUpdate: string | null;
  filters: {
    title: string;
    code: string;
    course_id: string;
    faculty_id: string;
  };
  pagination: { pageId: number; perPage: number; total: number };
}
