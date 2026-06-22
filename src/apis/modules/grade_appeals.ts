import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export interface GradeAppeal {
  id: number;
  enrollment_id: number;
  student_id?: number;
  student_name?: string;
  subject_name?: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  new_score?: number;
  note?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateGradeAppealBody {
  enrollment_id: number;
  reason: string;
}

export interface ReviewGradeAppealBody {
  approve: boolean;
  new_score?: number;
  note?: string;
}

const cfg = { showError: true, showWarn: true } as const;

export const gradeAppealsApi = {
  list: (params?: { status?: string }) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/grade_appeals`,
      { method: "GET" },
      params ?? {},
      cfg,
    ),
  getById: (id: number | string) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/grade_appeals/${id}`,
      { method: "GET" },
      {},
      cfg,
    ),
  create: (body: CreateGradeAppealBody) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/grade_appeals`,
      { method: "POST", data: body },
      {},
      cfg,
    ),
  review: (id: number | string, body: ReviewGradeAppealBody) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/grade_appeals/${id}/review`,
      { method: "POST", data: body },
      {},
      cfg,
    ),
};
