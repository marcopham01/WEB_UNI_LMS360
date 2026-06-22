import { IApi, ItemsResponse } from "@/apis/types";
import { ENDPOINT } from "@/apis/base/api";
import ApiService from "@/apis/base/Api.service";
import { pickDefined } from "@/utils/object";
import { FacultiesListResponse } from "@/stores/redux/modules/faculties/types";
import { FacultyDetailResponse } from "@/stores/redux/modules/faculties/types";
import {
  CreateFacultyBody,
  CreateFacultyResponse,
  UpdateFacultyBody,
  UpdateFacultyResponse,
  DeleteFacultyResponse,
} from "@/stores/redux/modules/faculties/types";

export type GetFacultiesApi = IApi<GetFacultiesRequest, GetFacultiesResponse>;

// response
type GetFacultiesResponse = ItemsResponse<any>;

// request
type GetFacultiesRequest = {
  page_id?: number;
  per_page?: number | -1;
  title?: string;
  code?: string;
  course_id?: number;
};

interface FacultiesParams {
  pageId?: number;
  perPage?: number;
  title?: string;
  code?: string;
  course_id?: string;
}

type FacultiesApiType = {
  fetchFaculties: any;
  fetchFacultyById: any;
  createFaculty: any;
  updateFaculty: any;
  deleteFaculty: any;
  getFaculties: (
    payload: GetFacultiesApi["request"],
  ) => Promise<GetFacultiesApi["response"]>;
};

const GET_FACULTIES = `${ENDPOINT.V3}/faculties`;

const FacultiesApi: FacultiesApiType = {
  fetchFaculties: (params?: FacultiesParams) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: params?.pageId ?? 1,
      per_page: params?.perPage ?? 10,
      title: params?.title,
      code: params?.code,
      course_id: params?.course_id,
    });

    const url = `${ENDPOINT.V3}/faculties`;
    return ApiService.axiosRequest<FacultiesListResponse>(
      url,
      options,
      queryParams,
      {
        showError: true,
        showWarn: true,
      },
    );
  },
  fetchFacultyById: (id: number | string) => {
    const options = {
      method: "GET",
    };

    const url = `${ENDPOINT.V3}/faculties/${id}`;
    return ApiService.axiosRequest<FacultyDetailResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },
  createFaculty: (body: CreateFacultyBody) => {
    const options = {
      method: "POST",
      data: body,
    };
    const url = `${ENDPOINT.V3}/faculties`;
    return ApiService.axiosRequest<CreateFacultyResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },
  updateFaculty: (id: number | string, body: UpdateFacultyBody) => {
    const options = {
      method: "PATCH",
      data: body,
    };
    const url = `${ENDPOINT.V3}/faculties/${id}`;
    return ApiService.axiosRequest<UpdateFacultyResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },
  deleteFaculty: (id: number | string) => {
    const options = {
      method: "DELETE",
    };
    const url = `${ENDPOINT.V3}/faculties/${id}`;
    return ApiService.axiosRequest<DeleteFacultyResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  getFaculties: async (payload: GetFacultiesApi["request"]) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: payload.page_id ?? 1,
      per_page: payload.per_page ?? 10,
      title: payload.title,
      code: payload.code,
      course_id: payload.course_id,
    });

    const res = await ApiService.axiosRequest<{
      data: GetFacultiesApi["response"];
    }>(GET_FACULTIES, options, queryParams);

    return res.data;
  },
};

export default FacultiesApi;

export { FacultiesApi };
