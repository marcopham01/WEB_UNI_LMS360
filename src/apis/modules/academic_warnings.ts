import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export interface AcademicWarning {
  student_id: number;
  student_code: string;
  student_name: string;
  semester_id: number;
  semester_name: string;
  warning_level: number;
  cumulative_gpa: number;
  credits_earned: number;
  note: string;
}

const cfg = { showError: true, showWarn: true } as const;

export const academicWarningsApi = {
  list: (params: { semester_id?: number | string } = {}): Promise<any> =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/academic_warnings`,
      { method: "GET" },
      params,
      cfg,
    ),
};
