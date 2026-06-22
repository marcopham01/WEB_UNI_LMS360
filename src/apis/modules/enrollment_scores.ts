import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

const cfg = { showError: true } as const;

export interface EnrollmentScore {
  enrollment_id: number;
  score_component_id: number;
  score: number;
  locked: boolean;
}

const V3 = ENDPOINT.V3;

export const enrollmentScoreApi = {
  listScores: (enrollmentId: number | string) =>
    ApiService.axiosRequest(
      `${V3}/enrollments/${enrollmentId}/scores`,
      { method: "GET" },
      {},
      cfg,
    ),

  putScore: (enrollmentId: number | string, body: { score_component_id: number; score: number }) =>
    ApiService.axiosRequest(
      `${V3}/enrollments/${enrollmentId}/scores`,
      { method: "PUT", data: body },
      {},
      cfg,
    ),

  lockScores: (enrollmentId: number | string) =>
    ApiService.axiosRequest(
      `${V3}/enrollments/${enrollmentId}/lock`,
      { method: "POST" },
      {},
      cfg,
    ),
};
