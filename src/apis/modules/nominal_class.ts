import { IApi, ItemsResponse } from "@/apis/types";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export type GetNominalClassesApi = IApi<
  GetNominalClassesRequest,
  GetNominalClassesResponse
>;

export type CreateNominalClassApi = IApi<
  CreateNominalClassRequest,
  CreateNominalClassResponse
>;

export type UpdateNominalClassApi = IApi<
  UpdateNominalClassRequest,
  UpdateNominalClassResponse
>;

export type DetailNominalClassApi = IApi<
  DetailNominalClassRequest,
  DetailNominalClassResponse
>;

// response
type GetNominalClassesResponse = ItemsResponse<NominalClass>;

type CreateNominalClassResponse = {
  nominal_class: NominalClass;
};

type UpdateNominalClassResponse = {
  nominal_class: NominalClass;
};

type DetailNominalClassResponse = {
  nominal_class: NominalClass;
};

// request
type GetNominalClassesRequest = {
  page?: number;
  per_page?: number;
  status?: "active" | "inactive";
  academic_year_id?: number;
  major_id?: number;
  faculty_id?: number;
  program_id?: number;
  keyword?: string;
  course_id?: number | string;
};

type CreateNominalClassRequest = {
  code: string;
  title: string;
  major_id: number;
  training_program_id: number;
  academic_year_id: number;
  description: string;
  status: "active" | "inactive";
};

type UpdateNominalClassRequest = {
  id: number;
  name: string;
  code: string;
  description?: string;
  status: "active" | "inactive";
  academic_year_id: number;
};

type DetailNominalClassRequest = {
  id: number;
};

// data type
export type NominalClass = {
  id: number;
  title: string;
  code: string;
  description?: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;

  major_id: number;
  major_name?: string;

  academic_year_id: number;
  academic_year_text?: string;

  program_id: number;
  program_name?: string;
};

const GET_NOMINAL_CLASSES = `${ENDPOINT.V3}/nominal_classes`;
const CREATE_NOMINAL_CLASS = `${ENDPOINT.V3}/nominal_classes`;
const UPDATE_NOMINAL_CLASS = (id: number) =>
  `${ENDPOINT.V3}/nominal_classes/${id}`;
const DELETE_NOMINAL_CLASS = (id: number) =>
  `${ENDPOINT.V3}/nominal_classes/${id}`;
const GET_DETAIL_NOMINAL_CLASS = (id: number) =>
  `${ENDPOINT.V3}/nominal_classes/${id}`;

type NominalClassApiType = {
  getNominalClasses: (
    payload: GetNominalClassesApi["request"],
  ) => Promise<GetNominalClassesApi["response"]>;

  createNominalClass: (
    payload: CreateNominalClassApi["request"],
  ) => Promise<CreateNominalClassApi["response"]>;

  updateNominalClass: (
    payload: UpdateNominalClassApi["request"],
  ) => Promise<UpdateNominalClassApi["response"]>;

  deleteNominalClass: (id: number) => Promise<{ success: boolean }>;

  getDetailNominalClass: (
    id: number,
  ) => Promise<DetailNominalClassApi["response"]>;
};

const NominalClassApi: NominalClassApiType = {
  getNominalClasses: async (payload: GetNominalClassesApi["request"]) => {
    const options = {
      method: "GET",
    };

    const res = await ApiService.axiosRequest<{
      data: GetNominalClassesApi["response"];
    }>(GET_NOMINAL_CLASSES, options, payload);

    return res.data;
  },

  createNominalClass: async (payload: CreateNominalClassApi["request"]) => {
    const options = {
      method: "POST",
      data: JSON.stringify(payload),
    };

    const res = await ApiService.axiosRequest<{
      data: CreateNominalClassApi["response"];
    }>(CREATE_NOMINAL_CLASS, options);

    return res.data;
  },

  updateNominalClass: async (payload: UpdateNominalClassApi["request"]) => {
    const { id, ...updateData } = payload;
    const options = {
      method: "PATCH",
      data: JSON.stringify(updateData),
    };

    const res = await ApiService.axiosRequest<{
      data: UpdateNominalClassApi["response"];
    }>(UPDATE_NOMINAL_CLASS(id), options);

    return res.data;
  },

  deleteNominalClass: async (id: number) => {
    const options = {
      method: "DELETE",
    };

    await ApiService.axiosRequest<{
      data: { success: boolean };
    }>(DELETE_NOMINAL_CLASS(id), options);

    return { success: true };
  },

  getDetailNominalClass: async (id: number) => {
    const options = {
      method: "GET",
    };

    const res = await ApiService.axiosRequest<{
      data: DetailNominalClassApi["response"];
    }>(GET_DETAIL_NOMINAL_CLASS(id), options);

    return res.data;
  },
};

export default NominalClassApi;

export { NominalClassApi };
