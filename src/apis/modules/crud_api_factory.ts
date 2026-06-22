import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

/**
 * Generic CRUD API factory cho domain academic-ops (tái sử dụng cho mọi entity).
 * Backend trả {data:{items,meta}} cho list và {data:{<key>}} cho item — handler tự bóc.
 *
 * VD: const academicYearApi = createCrudApi("academic_years");
 *     academicYearApi.list({ page: 1, per_page: 20 })
 */
export interface ListParams {
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface CrudApi<TItem = Record<string, unknown>> {
  resource: string;
  list: (params?: ListParams) => Promise<any>;
  getById: (id: number | string) => Promise<any>;
  create: (body: Partial<TItem>) => Promise<any>;
  update: (id: number | string, body: Partial<TItem>) => Promise<any>;
  remove: (id: number | string) => Promise<any>;
}

const cfg = { showError: true, showWarn: true } as const;

/**
 * @param resource path segment dưới /gd/v3 (vd "academic_years", "uni_subjects")
 */
export function createCrudApi<TItem = Record<string, unknown>>(
  resource: string,
): CrudApi<TItem> {
  const base = `${ENDPOINT.V3}/${resource}`;
  return {
    resource,
    list: (params: ListParams = {}) =>
      ApiService.axiosRequest(base, { method: "GET" }, { page: 1, per_page: 20, ...params }, cfg),
    getById: (id) =>
      ApiService.axiosRequest(`${base}/${id}`, { method: "GET" }, {}, cfg),
    create: (body) =>
      ApiService.axiosRequest(base, { method: "POST", data: body }, {}, cfg),
    update: (id, body) =>
      ApiService.axiosRequest(`${base}/${id}`, { method: "PATCH", data: body }, {}, cfg),
    remove: (id) =>
      ApiService.axiosRequest(`${base}/${id}`, { method: "DELETE" }, {}, cfg),
  };
}
