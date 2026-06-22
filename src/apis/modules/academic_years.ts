import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface AcademicYear {
  id: number;
  code: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

export const academicYearsApi = createCrudApi<AcademicYear>("academic_years");
