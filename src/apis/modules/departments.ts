import { IApi, ItemsResponse } from "@/apis/types";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { pickDefined } from "@/utils/object";
import {
  DepartmentListResponse,
  DepartmentDetailResponse,
  CreateDepartmentBody,
  CreateDepartmentResponse,
  UpdateDepartmentBody,
  UpdateDepartmentResponse,
  DeleteDepartmentResponse,
  DepartmentsParams,
} from "@/stores/redux/modules/departments/types";

export type GetDepartmentsApi = IApi<
  GetDepartmentsRequest,
  GetDepartmentsResponse
>;

// response
type GetDepartmentsResponse = ItemsResponse<any>;

// request
type GetDepartmentsRequest = {
  page_id?: number;
  per_page?: number | -1;
  title?: string;
  code?: string;
  course_id?: string;
  faculty_id?: string;
};

const GET_DEPARTMENTS = `${ENDPOINT.V3}/departments`;

type DepartmentApiType = {
  fetchDepartments: any;
  fetchDepartmentById: any;
  createDepartment: any;
  updateDepartment: any;
  deleteDepartment: any;
  getDepartments: (
    payload: GetDepartmentsApi["request"],
  ) => Promise<GetDepartmentsApi["response"]>;
};

const DepartmentsApi: DepartmentApiType = {
  fetchDepartments: (params?: DepartmentsParams) => {
    const options = { method: "GET" as const };
    const queryParams = pickDefined({
      page_id: params?.pageId ?? 1,
      per_page: params?.perPage ?? 10,
      title: params?.title,
      code: params?.code,
      course_id: params?.course_id,
      faculty_id: params?.faculty_id,
    });
    const url = `${ENDPOINT.V3}/departments`;
    return ApiService.axiosRequest<DepartmentListResponse>(
      url,
      options,
      queryParams,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  fetchDepartmentById: (id: number | string) => {
    const url = `${ENDPOINT.V3}/departments/${id}`;
    return ApiService.axiosRequest<DepartmentDetailResponse>(
      url,
      { method: "GET" },
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  createDepartment: (body: CreateDepartmentBody) => {
    const url = `${ENDPOINT.V3}/departments`;
    return ApiService.axiosRequest<CreateDepartmentResponse>(
      url,
      { method: "POST", data: body },
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  updateDepartment: (id: number | string, body: UpdateDepartmentBody) => {
    const url = `${ENDPOINT.V3}/departments/${id}`;
    return ApiService.axiosRequest<UpdateDepartmentResponse>(
      url,
      { method: "PATCH", data: body },
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  deleteDepartment: (id: number | string) => {
    const url = `${ENDPOINT.V3}/departments/${id}`;
    return ApiService.axiosRequest<DeleteDepartmentResponse>(
      url,
      { method: "DELETE" },
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  getDepartments: async (payload: GetDepartmentsApi["request"]) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: payload.page_id ?? 1,
      per_page: payload.per_page ?? 10,
      title: payload.title,
      code: payload.code,
      course_id: payload.course_id,
      faculty_id: payload.faculty_id,
    });

    const res = await ApiService.axiosRequest<{
      data: GetDepartmentsApi["response"];
    }>(GET_DEPARTMENTS, options, queryParams);

    return res.data;
  },
};

export default DepartmentsApi;

export { DepartmentsApi };
