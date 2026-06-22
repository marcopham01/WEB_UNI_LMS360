import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

const cfg = { showError: true } as const;

export interface ScoreComponent {
  id: number;
  course_section_id: number;
  code: string;
  name: string;
  weight: number;
  max_score: number;
  is_final: boolean;
  floor_score: number;
  created_at: string;
  updated_at: string;
}

const V3 = ENDPOINT.V3;

export const scoreComponentApi = {
  listBySectionId: (sectionId: number | string, params: Record<string, unknown> = {}) =>
    ApiService.axiosRequest(
      `${V3}/course_sections/${sectionId}/score_components`,
      { method: "GET" },
      { page: 1, per_page: 50, ...params },
      cfg,
    ),

  createForSection: (sectionId: number | string, body: Partial<ScoreComponent>) =>
    ApiService.axiosRequest(
      `${V3}/course_sections/${sectionId}/score_components`,
      { method: "POST", data: body },
      {},
      cfg,
    ),

  update: (id: number | string, body: Partial<ScoreComponent>) =>
    ApiService.axiosRequest(`${V3}/score_components/${id}`, { method: "PATCH", data: body }, {}, cfg),

  remove: (id: number | string) =>
    ApiService.axiosRequest(`${V3}/score_components/${id}`, { method: "DELETE" }, {}, cfg),
};
