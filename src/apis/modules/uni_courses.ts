import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface UniCourse {
  id: number;
  code: string;
  name: string;
  english_name: string;
  department_id: number;
  faculty_id: number;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

export const coursesApi = createCrudApi<UniCourse>("uni_courses");
