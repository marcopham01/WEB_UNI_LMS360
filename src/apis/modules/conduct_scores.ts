import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export interface ConductScore {
  id: number;
  student_id: number;
  semester_id: number;
  semester_name?: string;
  score: number;
  note?: string;
  status: "draft" | "approved";
  approved_by?: number;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UpsertConductScoreBody {
  semester_id: number;
  score: number;
  note?: string;
}

const cfg = { showError: true, showWarn: true } as const;

export const conductScoresApi = {
  list: (studentId: number | string) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/conduct_scores`,
      { method: "GET" },
      {},
      cfg,
    ),
  upsert: (studentId: number | string, body: UpsertConductScoreBody) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/conduct_scores`,
      { method: "PUT", data: body },
      {},
      cfg,
    ),
  approve: (id: number | string) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/conduct_scores/${id}/approve`,
      { method: "POST", data: {} },
      {},
      cfg,
    ),
};
