import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface UniSubject {
  id: number;
  course_id: number;
  department_id: number;
  code: string;
  name: string;
  english_name: string;
  credits: number;
  theory_hours: number;
  practice_hours: number;
  subject_type: "required" | "elective" | "general";
  grade_kind: "numeric" | "pass_fail" | "exempt";
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

export const subjectsApi = createCrudApi<UniSubject>("uni_subjects");
