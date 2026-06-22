import { IApi, MultipleResponse, ItemsResponse } from "@/apis/types";
import { ENDPOINT } from "@/apis/base/api";
import ApiService from "@/apis/base/Api.service";
import { pickDefined } from "@/utils/object";
import {
  LecturersListResponse,
  LecturerDetailResponse,
} from "@/stores/redux/modules/lecturers/types";

export interface Lecturer {
  id: number;
  employee_code: string;
  position: string;
  faculty_id: number;
  faculty_name: string;
  faculty_code: string;
  major_id: number;
  major_name: string;
  major_code: string;
  academic_title: string;
  academic_degree: string;
  employment_type: string;
  specialization: string;
  hire_date: string;
  teaching_experience: number;
  certificates: string;
  notes: string;
  status: string;
  created_at: string;
  updated_at: string;
  user_id: number;
  username: string;
  user_fullname: string;
  user_email: string;
  user_phone: string;
  user_gender: string;
  user_birthday: string;
  user_address: string;
  identity_card: string;
  identity_card_issue_date: string;
  ministry_id: string;
  description: string;
}

// request
export type GetLecturersApi = IApi<GetLecturersRequest, GetLecturersResponse>;
export type GetLecturerDetailApi = IApi<
  GetLecturerDetailRequest,
  GetLecturerDetailResponse
>;
export type CreateLecturerApi = IApi<
  CreateLecturerRequest,
  CreateLecturerResponse
>;
export type UpdateLecturerApi = IApi<
  UpdateLecturerRequest,
  UpdateLecturerResponse
>;
export type DeleteLecturerApi = IApi<
  DeleteLecturerRequest,
  DeleteLecturerResponse
>;

// response
type GetLecturersResponse = ItemsResponse<Lecturer>;
type GetLecturerDetailResponse = Lecturer;
type CreateLecturerResponse = MultipleResponse<"lecturers", Lecturer>;
type UpdateLecturerResponse = MultipleResponse<"lecturers", Lecturer>;
type DeleteLecturerResponse = object;

// request
type GetLecturersRequest = {
  page_id?: number;
  per_page?: number | -1;
  name?: string;
  email?: string;
  department_id?: number;
  faculty_id?: number;
  status?: string;
  has_account?: boolean;
};
type GetLecturerDetailRequest = {
  lecturer_id: number;
};
type CreateLecturerRequest = {
  lecturers: {
    // Account Information
    username: string;
    password: string;
    role: "teacher";
    account_status: "active" | "inactive";

    // Personal Information
    fullname: string;
    date_of_birth: string;
    employee_code: string;
    ministry_id: string;
    identity_card: string;
    gender: "male" | "female" | "other";
    identity_card_issue_date: string;
    identity_card_issue_place: string;
    phone: string;
    email: string;
    working_status: "working" | "not_working";
    ethnicity: string;
    nationality: string;
    religion: string;
    address: string;
    ward: string;
    province: string;
    description: string;

    // Academic Information
    faculty_id: number;
    major_id: number;
    specialization: string;
    position: string;
    academic_title: string;
    academic_degree: string;
    employment_type: string;
    status: string;
    hire_date: string;
    teaching_experience: number;
    certificates: string;
    subjects_taught: string[];

    notes: string;
  }[];
};
type UpdateLecturerRequest = {
  lecturer_id: number;
  // Account Information
  username?: string;
  password?: string;
  role: "teacher";
  account_status?: "active" | "inactive";

  // Personal Information
  fullname?: string;
  date_of_birth?: string;
  employee_code?: string;
  ministry_id?: string;
  identity_card?: string;
  gender?: "male" | "female" | "other";
  identity_card_issue_date?: string;
  identity_card_issue_place?: string;
  phone?: string;
  email?: string;
  working_status?: "working" | "not_working";
  ethnicity?: string;
  nationality?: string;
  religion?: string;
  address?: string;
  ward?: string;
  province?: string;
  description?: string;

  // Academic Information
  faculty_id?: number;
  major_id?: number;
  specialization?: string;
  position?: string;
  academic_title?: string;
  academic_degree?: string;
  employment_type?: string;
  status?: string;
  hire_date?: string;
  teaching_experience?: number;
  certificates?: string;
  subjects_taught?: string[];

  notes?: string;
};
type DeleteLecturerRequest = {
  lecturer_id: number;
};

interface LecturersParams {
  pageId?: number;
  perPage?: number;
  faculty_id?: number;
  major_id?: number;
  employment_type?: "chinh_thuc" | "hop_dong" | "thinh_giang" | "ban_thoi_gian";
  status?: "active" | "inactive" | "retired" | "suspended";
  keyword?: string;
}

// end point
const GET_TEACHERS = `${ENDPOINT.V3}/lecturers`;
const GET_LECTURER_DETAIL = `${ENDPOINT.V3}/lecturers/:id`;
const CREATE_LECTURER = `${ENDPOINT.V3}/lecturers`;
const UPDATE_LECTURER = `${ENDPOINT.V3}/lecturers/:id`;
const DELETE_LECTURER = `${ENDPOINT.V3}/lecturers/:id`;

type LecturerApiType = {
  fetchLecturers: any;
  fetchLecturerById: any;
  getLecturers: (
    payload: GetLecturersApi["request"],
  ) => Promise<GetLecturersApi["response"]>;
  getLecturerDetail: (
    payload: GetLecturerDetailApi["request"],
  ) => Promise<GetLecturerDetailApi["response"]>;
  createLecturer: (
    payload: CreateLecturerApi["request"],
  ) => Promise<CreateLecturerApi["response"]>;
  updateLecturer: (
    payload: UpdateLecturerApi["request"],
  ) => Promise<UpdateLecturerApi["response"]>;
  deleteLecturer: (
    payload: DeleteLecturerApi["request"],
  ) => Promise<DeleteLecturerApi["response"]>;
};

const LecturersApi: LecturerApiType = {
  fetchLecturers: (params?: LecturersParams) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: params?.pageId ?? 1,
      per_page: params?.perPage ?? 20,
      faculty_id: params?.faculty_id,
      major_id: params?.major_id,
      employment_type: params?.employment_type,
      status: params?.status,
      keyword: params?.keyword,
    });

    const url = `${ENDPOINT.V3}/lecturers`;
    return ApiService.axiosRequest<LecturersListResponse>(
      url,
      options,
      queryParams,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  fetchLecturerById: (id: number | string) => {
    const options = {
      method: "GET",
    };

    const url = `${ENDPOINT.V3}/lecturers/${id}`;
    return ApiService.axiosRequest<LecturerDetailResponse>(
      url,
      options,
      undefined,
      {
        showError: true,
        showWarn: true,
      },
    );
  },

  getLecturers: async (payload: GetLecturersApi["request"]) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      ...payload,
      page_id: payload?.page_id ?? 1,
      per_page: payload.per_page ?? 20,
    });

    const res = await ApiService.axiosRequest<{
      data: GetLecturersApi["response"];
    }>(GET_TEACHERS, options, queryParams);

    return res.data;
  },

  getLecturerDetail: async (payload: GetLecturerDetailApi["request"]) => {
    const options = {
      method: "GET",
    };

    const res = await ApiService.axiosRequest<any>(
      GET_LECTURER_DETAIL.replace(":id", payload.lecturer_id.toString()),
      options,
      undefined,
    );

    // BE returns { lecturer: {...} }; unwrap to get the Lecturer object
    return (res as any)?.data?.lecturer as GetLecturerDetailApi["response"];
  },

  createLecturer: async (payload: CreateLecturerApi["request"]) => {
    const options = {
      method: "POST",
      data: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
    };

    const res = await ApiService.axiosRequest<{
      data: CreateLecturerApi["response"];
    }>(CREATE_LECTURER, options, undefined);

    return res.data;
  },

  updateLecturer: async (payload: UpdateLecturerApi["request"]) => {
    const options = {
      method: "PATCH",
      data: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
    };

    // Body travels in `options.data`; passing `payload` as the 3rd arg would
    // also serialize every field (incl. password) into the URL query string.
    const res = await ApiService.axiosRequest<{
      data: UpdateLecturerApi["response"];
    }>(
      UPDATE_LECTURER.replace(":id", payload.lecturer_id.toString()),
      options,
      undefined,
    );

    return res.data;
  },

  deleteLecturer: async (payload: DeleteLecturerApi["request"]) => {
    const options = {
      method: "DELETE",
    };

    const res = await ApiService.axiosRequest<{
      data: DeleteLecturerApi["response"];
    }>(
      DELETE_LECTURER.replace(":id", payload.lecturer_id.toString()),
      options,
      payload,
    );

    return res.data;
  },
};

export default LecturersApi;

export { LecturersApi };
