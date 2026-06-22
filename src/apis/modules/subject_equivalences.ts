import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface SubjectEquivalence {
  id: number;
  subject_id: number;
  equivalent_subject_id: number;
  direction: "one_way" | "two_way";
  note: string;
  equivalent_subject_code?: string;
  equivalent_subject_name?: string;
  created_at: string;
  updated_at: string;
}

const cfg = { showError: true, showWarn: true } as const;

/** CRUD cho record đã tồn tại: PATCH/DELETE /gd/v3/subject_equivalences/:id */
export const subjectEquivalencesApi = createCrudApi<SubjectEquivalence>("subject_equivalences");

/**
 * List học phần tương đương: GET /gd/v3/uni_subjects/:subjectId/equivalences
 */
export function listSubjectEquivalences(subjectId: number | string, params: Record<string, unknown> = {}) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/uni_subjects/${subjectId}/equivalences`,
    { method: "GET" },
    { page: 1, per_page: -1, ...params },
    cfg,
  );
}

/**
 * Tạo học phần tương đương: POST /gd/v3/uni_subjects/:subjectId/equivalences
 */
export function createSubjectEquivalence(subjectId: number | string, body: Partial<SubjectEquivalence>) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/uni_subjects/${subjectId}/equivalences`,
    { method: "POST", data: body },
    {},
    cfg,
  );
}
