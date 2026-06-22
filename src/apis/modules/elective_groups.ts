import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

export interface ElectiveGroup {
  id: number;
  program_id: number;
  group_code: string;
  name: string;
  min_credits: number;
  description: string;
  created_at: string;
  updated_at: string;
}

const cfg = { showError: true, showWarn: true } as const;

/** CRUD cho record đã tồn tại: PATCH/DELETE /gd/v3/elective_groups/:id */
export const electiveGroupsApi = createCrudApi<ElectiveGroup>("elective_groups");

/**
 * List nhóm tự chọn trong một CTĐT: GET /gd/v3/training_programs/:programId/elective_groups
 */
export function listElectiveGroups(programId: number | string, params: Record<string, unknown> = {}) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/training_programs/${programId}/elective_groups`,
    { method: "GET" },
    { page: 1, per_page: -1, ...params },
    cfg,
  );
}

/**
 * Tạo nhóm tự chọn trong CTĐT: POST /gd/v3/training_programs/:programId/elective_groups
 */
export function createElectiveGroup(programId: number | string, body: Partial<ElectiveGroup>) {
  return ApiService.axiosRequest(
    `${ENDPOINT.V3}/training_programs/${programId}/elective_groups`,
    { method: "POST", data: body },
    {},
    cfg,
  );
}
