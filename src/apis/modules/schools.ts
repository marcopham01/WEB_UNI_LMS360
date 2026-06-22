import { ENDPOINT } from "@/apis/base/api";
import ApiService from "@/apis/base/Api.service";
import { pickDefined } from "@/utils/object";

// ----------------------------------------------------------------------
// Tenant (trường) — mô hình SaaS multi-tenant.
// Backend nhóm endpoint `${ENDPOINT.V3}/schools` đã mở quyền cho super_admin.
// ----------------------------------------------------------------------

export type SchoolStatus = "active" | "suspended" | "trial";

export interface School {
  id: number;
  name: string;
  code: string;
  type: number;
  shape: number;
  is_active: boolean;
  status: SchoolStatus;
  subscription_plan: string;
  max_users: number;
  trial_ends_at: string | null; // ISO8601 Date String or null
  num_grade: number;
  num_subject: number;
  address: string;
  created_at: string; // ISO8601 Date String
  updated_at: string; // ISO8601 Date String
}

// --- params / request ---
export interface SchoolsParams {
  pageId?: number;
  perPage?: number;
}

export interface CreateSchoolBody {
  name: string;
  code: string;
  status: SchoolStatus;
  subscription_plan?: string;
  max_users?: number;
  trial_ends_at?: string | null;
  is_active?: boolean;
}

export type UpdateSchoolBody = Partial<CreateSchoolBody>;

// --- responses ---
export interface SchoolsListResponse {
  // Backend trả `{ data: { schools: [...], status } }` (xem exam/edu_school_handler.go).
  data: {
    schools: School[];
    status?: string;
  };
}

export interface SchoolDetailResponse {
  data: {
    record: School;
    status?: string;
  };
}

export interface CreateSchoolResponse {
  data: {
    record: School;
    status?: string;
  };
}

export interface UpdateSchoolResponse {
  data: {
    record: School;
    status?: string;
  };
}

export interface DeleteSchoolResponse {
  data: {
    status: string;
    message?: string;
  };
}

const SchoolsApi = {
  fetchSchools: (params?: SchoolsParams) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: params?.pageId ?? 1,
      per_page: params?.perPage ?? 10,
    });

    const url = `${ENDPOINT.V3}/schools`;
    return ApiService.axiosRequest<SchoolsListResponse>(
      url,
      options,
      queryParams,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  fetchSchoolById: (id: number | string) => {
    const options = {
      method: "GET",
    };

    const url = `${ENDPOINT.V3}/schools/${id}`;
    return ApiService.axiosRequest<SchoolDetailResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  createSchool: (body: CreateSchoolBody) => {
    const options = {
      method: "POST",
      data: body,
    };

    const url = `${ENDPOINT.V3}/schools`;
    return ApiService.axiosRequest<CreateSchoolResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  updateSchool: (id: number | string, body: UpdateSchoolBody) => {
    const options = {
      method: "PATCH",
      data: body,
    };

    const url = `${ENDPOINT.V3}/schools/${id}`;
    return ApiService.axiosRequest<UpdateSchoolResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  deleteSchool: (id: number | string) => {
    const options = {
      method: "DELETE",
    };

    const url = `${ENDPOINT.V3}/schools/${id}`;
    return ApiService.axiosRequest<DeleteSchoolResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },
};

export default SchoolsApi;

export { SchoolsApi };
