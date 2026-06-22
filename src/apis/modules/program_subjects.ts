import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface ProgramSubject {
  id: number;
  program_id: number;
  subject_id: number;
  semester_no: number;
  is_required: boolean;
  elective_group_id: number | null;
  subject_code?: string;
  subject_name?: string;
  credits?: number;
  created_at: string;
  updated_at: string;
}

const cfg = { showError: true, showWarn: true } as const;

/** CRUD cho record đã tồn tại: PATCH/DELETE /gd/v3/program_subjects/:id */
export const programSubjectsApi = createCrudApi<ProgramSubject>("program_subjects");

/**
 * List học phần trong một CTĐT: GET /gd/v3/training_programs/:programId/subjects
 */
export function listProgramSubjects(programId: number | string, params: Record<string, unknown> = {}) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/training_programs/${programId}/subjects`,
    { method: "GET" },
    { page: 1, per_page: -1, ...params },
    cfg,
  );
}

/**
 * Thêm học phần vào CTĐT: POST /gd/v3/training_programs/:programId/subjects
 */
export function createProgramSubject(programId: number | string, body: Partial<ProgramSubject>) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/training_programs/${programId}/subjects`,
    { method: "POST", data: body },
    {},
    cfg,
  );
}
