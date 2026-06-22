import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface SubjectPrerequisite {
  id: number;
  subject_id: number;
  required_subject_id: number;
  relation: "prerequisite" | "corequisite" | "previous";
  required_subject_code?: string;
  required_subject_name?: string;
  created_at: string;
  updated_at: string;
}

const cfg = { showError: true, showWarn: true } as const;

/** CRUD cho record đã tồn tại: PATCH/DELETE /gd/v3/subject_prerequisites/:id */
export const subjectPrerequisitesApi = createCrudApi<SubjectPrerequisite>("subject_prerequisites");

/**
 * List điều kiện tiên quyết của học phần: GET /gd/v3/uni_subjects/:subjectId/prerequisites
 */
export function listSubjectPrerequisites(subjectId: number | string, params: Record<string, unknown> = {}) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/uni_subjects/${subjectId}/prerequisites`,
    { method: "GET" },
    { page: 1, per_page: -1, ...params },
    cfg,
  );
}

/**
 * Tạo điều kiện tiên quyết: POST /gd/v3/uni_subjects/:subjectId/prerequisites
 */
export function createSubjectPrerequisite(subjectId: number | string, body: Partial<SubjectPrerequisite>) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/uni_subjects/${subjectId}/prerequisites`,
    { method: "POST", data: body },
    {},
    cfg,
  );
}
