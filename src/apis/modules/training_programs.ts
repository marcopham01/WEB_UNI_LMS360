import { IApi, ItemsResponse } from "@/apis/types";
import { ENDPOINT } from "@/apis/base/api";
import ApiService from "@/apis/base/Api.service";
import { pickDefined } from "@/utils/object";
import {
  TrainingProgramListResponse,
  TrainingProgramDetailResponse,
  CreateTrainingProgramBody,
  CreateTrainingProgramResponse,
  UpdateTrainingProgramBody,
  UpdateTrainingProgramResponse,
  DeleteTrainingProgramResponse,
  TrainingProgramsParams,
} from "@/stores/redux/modules/training_programs/types";

export type TrainingProgramApiType = {
  getTrainingPrograms: (
    payload: GetTrainingProgramsRequest,
  ) => Promise<GetTrainingProgramsResponse>;
};

// request
export type GetTrainingProgramsApi = IApi<
  GetTrainingProgramsRequest,
  GetTrainingProgramsResponse
>;

// response
type GetTrainingProgramsResponse = ItemsResponse<TrainingProgram>;

// request
type GetTrainingProgramsRequest = {
  page?: number;
  per_page?: number;
};

// data type
export type TrainingProgram = {
  id: number;
  name: string;
  code: string;
  description?: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
};

const TrainingProgramsApi = {
  fetchTrainingPrograms: (params: TrainingProgramsParams) => {
    const options = { method: "GET" as const };
    const queryParams = pickDefined({
      page: params.page ?? 1,
      per_page: params.per_page ?? 10,
      major_id: params.major_id,
      faculty_id: params.faculty_id,
      status: params.status,
      academic_year_id: params.academic_year_id,
      program_type: params.program_type,
      level: params.level,
      education_system: params.education_system,
      delivery_type: params.delivery_type,
      degree_type: params.degree_type,
      keyword: params.keyword,
      course_id: params.course_id,
    });
    const url = `${ENDPOINT.V3}/training_programs`;
    return ApiService.axiosRequest<TrainingProgramListResponse>(
      url,
      options,
      queryParams,
      { showError: true, showWarn: true },
    );
  },

  fetchTrainingProgramById: (id: number | string) => {
    const url = `${ENDPOINT.V3}/training_programs/${id}`;
    return ApiService.axiosRequest<TrainingProgramDetailResponse>(
      url,
      { method: "GET" },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  createTrainingProgram: (body: CreateTrainingProgramBody) => {
    const url = `${ENDPOINT.V3}/training_programs`;
    return ApiService.axiosRequest<CreateTrainingProgramResponse>(
      url,
      { method: "POST", data: body },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  updateTrainingProgram: (
    id: number | string,
    body: UpdateTrainingProgramBody,
  ) => {
    const url = `${ENDPOINT.V3}/training_programs/${id}`;
    return ApiService.axiosRequest<UpdateTrainingProgramResponse>(
      url,
      { method: "PATCH", data: body },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  deleteTrainingProgram: (id: number | string) => {
    const url = `${ENDPOINT.V3}/training_programs/${id}`;
    return ApiService.axiosRequest<DeleteTrainingProgramResponse>(
      url,
      { method: "DELETE" },
      undefined,
      { showError: true, showWarn: true },
    );
  },

  getTrainingPrograms: (params: TrainingProgramsParams) => {
    return TrainingProgramsApi.fetchTrainingPrograms(params);
  },
};

export default TrainingProgramsApi;

export { TrainingProgramsApi };

// Re-export shared types from the Redux module (preserved from the original index.ts).
export type {

  TrainingProgramsParams,
  TrainingProgramListResponse,
  TrainingProgramDetailResponse,
  CreateTrainingProgramBody,
  UpdateTrainingProgramBody,
  CreateTrainingProgramResponse,
  UpdateTrainingProgramResponse,
  DeleteTrainingProgramResponse,
} from "@/stores/redux/modules/training_programs/types";
