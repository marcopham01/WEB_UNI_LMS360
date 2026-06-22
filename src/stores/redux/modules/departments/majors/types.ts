import { ItemsResponse } from "@/apis/types";

export interface Major {
  id: number;
  code: string;
  title: string;
  english_title?: string;
  description?: string;
  faculty_id: number;
  faculty_name?: string;
  faculty_code?: string;
  status: string; // "active" | "inactive"
  number_of_programs?: number;
  training_program_count?: number;
  available_slots?: number;
  created_by: number;
  created_at: string;
  updated_at: string;
  updated_by?: number;
  updated_by_username?: string;
}

export interface MajorsParams {
  pageId: number;
  perPage: number;
  faculty_id?: number | string;
  status?: string;
  keyword?: string;
  code?: string;
  course_id?: string;
}

export interface MajorsListResponse {
  data: ItemsResponse<Major>;
}

export interface MajorDetailResponse {
  data: { major: Major };
}

export interface CreateMajorBody {
  faculty_id: number;
  title: string;
  code: string;
  description?: string;
  number_of_programs?: number;
  status: string; // "active" | "inactive"
}

export interface CreateMajorResponse {
  data: { major: Major };
}

export interface UpdateMajorBody extends CreateMajorBody { }

export interface UpdateMajorResponse {
  data: { major: Major };
}

export interface DeleteMajorResponse {
  data: { message: string };
}


