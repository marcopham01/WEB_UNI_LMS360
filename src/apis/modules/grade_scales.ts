import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { createCrudApi } from "./crud_api_factory";

export interface GradeScale {
  id: number;
  min_score: number;
  max_score: number;
  letter: string;
  grade_point: number;
  is_pass: boolean;
  counts_gpa: boolean;
  order_no: number;
  created_at: string;
  updated_at: string;
}

export interface GradeScaleConvertResult {
  score: number;
  letter: string;
  grade_point: number;
  is_pass: boolean;
}

const BASE = `${ENDPOINT.V3}/grade_scales`;
const cfg = { showError: true, showWarn: true } as const;

export const gradeScalesApi = {
  ...createCrudApi<GradeScale>("grade_scales"),

  convert: (score: number): Promise<any> =>
    ApiService.axiosRequest(
      `${BASE}/convert`,
      { method: "GET" },
      { score },
      cfg,
    ),
};
