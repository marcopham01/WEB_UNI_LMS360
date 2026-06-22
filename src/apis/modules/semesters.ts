import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface Semester {
  id: number;
  academic_year_id: number;
  code: string;
  name: string;
  order_no: number;
  term_type: "main" | "summer" | "supplementary";
  is_current: boolean;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

export const semestersApi = createCrudApi<Semester>("semesters");
