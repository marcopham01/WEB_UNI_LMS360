import { IApi, ItemsResponse } from "@/apis/types";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { pickDefined } from "@/utils/object";
import {
  MajorsListResponse,
  MajorDetailResponse,
  CreateMajorBody,
  CreateMajorResponse,
  UpdateMajorBody,
  UpdateMajorResponse,
  DeleteMajorResponse,
  MajorsParams,
} from "@/stores/redux/modules/departments/majors/types";

export type GetMajorsApi = IApi<GetMajorsRequest, GetMajorsResponse>;

// response
type GetMajorsResponse = ItemsResponse<any>;

// request
type GetMajorsRequest = {
  page_id?: number;
  per_page?: number | -1;
  status?: "active" | "inactive";
};

const GET_MAJORS = `${ENDPOINT.V3}/majors`;

type MajorsApiType = {
  fetchMajors: (params: MajorsParams) => Promise<MajorsListResponse>;
  fetchMajorById: (id: number | string) => Promise<MajorDetailResponse>;
  createMajor: (body: CreateMajorBody) => Promise<CreateMajorResponse>;
  updateMajor: (
    id: number | string,
    body: UpdateMajorBody,
  ) => Promise<UpdateMajorResponse>;
  deleteMajor: (id: number | string) => Promise<DeleteMajorResponse>;
  getMajors: (
    params: GetMajorsApi["request"],
  ) => Promise<GetMajorsApi["response"]>;
};

const MajorsApi: MajorsApiType = {
  fetchMajors: (params: MajorsParams) => {
    const options = { method: "GET" as const };
    const queryParams = pickDefined({
      page_id: params.pageId,
      per_page: params.perPage,
      faculty_id: params.faculty_id,
      status: params.status,
      keyword: params.keyword,
      code: params.code,
    });
    const url = `${ENDPOINT.V3}/majors`;
    return ApiService.axiosRequest<MajorsListResponse>(
      url,
      options,
      queryParams,
      { showError: true, showWarn: true },
    );
  },

  fetchMajorById: (id: number | string) => {
    const url = `${ENDPOINT.V3}/majors/${id}`;
    return ApiService.axiosRequest<MajorDetailResponse>(
      url,
      { method: "GET" },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  createMajor: (body: CreateMajorBody) => {
    const url = `${ENDPOINT.V3}/majors`;
    return ApiService.axiosRequest<CreateMajorResponse>(
      url,
      { method: "POST", data: body },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  updateMajor: (id: number | string, body: UpdateMajorBody) => {
    const url = `${ENDPOINT.V3}/majors/${id}`;
    return ApiService.axiosRequest<UpdateMajorResponse>(
      url,
      { method: "PATCH", data: body },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  deleteMajor: (id: number | string) => {
    const url = `${ENDPOINT.V3}/majors/${id}`;
    return ApiService.axiosRequest<DeleteMajorResponse>(
      url,
      { method: "DELETE" },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  getMajors: async (params: GetMajorsApi["request"]) => {
    const options = { method: "GET" as const };
    const queryParams = pickDefined({
      page_id: params.page_id ?? 1,
      per_page: params.per_page ?? 20,
      status: params.status,
    });
    const res = await ApiService.axiosRequest<{
      data: GetMajorsApi["response"];
    }>(GET_MAJORS, options, queryParams, { showError: true, showWarn: true });
    return res.data;
  },
};

export default MajorsApi;

export { MajorsApi };
