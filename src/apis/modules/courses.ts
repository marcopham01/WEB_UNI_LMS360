import { IApi } from "@/apis/types";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { pickDefined } from "@/utils/object";

export type CourseType = {
  course_id: number;
  course_name: string;
  course_code: string;
  program_type: "theo_chinh_khoa_truong" | "mo_rong_tu_do";
  faculty_id?: number;
  department_id?: number;
  subject_id?: number;
  field_id?: number;
  description?: string;
  avatar?: string;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
  is_publish?: boolean;
};

export type LearningStructureType = {
  course_id: string;
  id: number;
  structure_name: string;
  is_published: boolean;
  children?: LearningStructureType[];
};

export type CourseViewType = CourseType & {
  faculty_name?: string;
  department_name?: string;
  subject_name?: string;
  field_name?: string;
  created_by_name?: string;
  created_at: string;
};

// ==== API ====
export type GetCoursesApi = IApi<GetCoursesRequest, GetCoursesResponse>;
export type CreateCourseApi = IApi<CreateCourseRequest, CreateCourseResponse>;
export type UpdateCourseApi = IApi<UpdateCourseRequest, UpdateCourseResponse>;
export type DeleteCourseApi = IApi<DeleteCourseRequest, DeleteCourseResponse>;
export type GetCourseDetailApi = IApi<
  GetCourseDetailRequest,
  GetCourseDetailResponse
>;
export type GetStructureContentApi = IApi<
  GetStructureContentRequest,
  GetStructureContentResponse
>;
export type CreateStructureContentApi = IApi<
  CreateStructureContentRequest,
  CreateStructureContentResponse
>;
export type UpdateStructureContentApi = IApi<
  UpdateStructureContentRequest,
  UpdateStructureContentResponse
>;
export type DeleteStructureContentApi = IApi<
  DeleteStructureContentRequest,
  DeleteStructureContentResponse
>;
export type GetContentCourseApi = IApi<
  GetContentCourseRequest,
  GetContentCourseResponse
>;
export type CreateContentCourseApi = IApi<
  CreateContentCourseRequest,
  CreateContentCourseResponse
>;
export type UpdateContentCourseApi = IApi<
  UpdateContentCourseRequest,
  UpdateContentCourseResponse
>;
export type DeleteContentCourseApi = IApi<
  DeleteContentCourseRequest,
  DeleteContentCourseResponse
>;

// ==== REQUEST ====
export type GetCoursesRequest = {
  page_id: number;
  per_page: number;
};
export type CreateCourseRequest = {
  course_code: string; // Mã khoá học
  course_name: string; // Tên khoá học
  description?: string; // Mô tả khoá học
  avatar?: string; // Ảnh đại diện khoá học
  program_type: "theo_chinh_khoa_truong" | "mo_rong_tu_do"; // Nội dung chương trình khoá học

  // khoa học mở rộng tự do
  field_id?: number; // Lĩnh vực

  // khoa học chính khoá
  faculty_id?: number; // Khoa
  department_id?: number; // Bộ môn
  subject_id?: number; // Môn học
};
export type UpdateCourseRequest = {
  course_id: number;
};
export type DeleteCourseRequest = {
  course_id: number;
};
export type GetCourseDetailRequest = {
  course_id: number;
};
export type GetStructureContentRequest = {
  course_id: string;
};
export type CreateStructureContentRequest = {
  course_id: string;
  structure_name: string;
  parent_id?: number;
  is_published: boolean;
};
export type UpdateStructureContentRequest = {
  course_id: string;
  structure_id: number;
  structure_name?: string;
  is_published?: boolean;
  parent_id?: number;
};
export type DeleteStructureContentRequest = {
  course_id: string;
  structure_id: number;
};
export type GetContentCourseRequest = {
  course_id: string;
  page_id: number;
  per_page: number | -1;
  part_id?: number;
  lesson_id?: number;
  chapter_id?: number;
};
export type CreateContentCourseRequest = {
  content_id: string;
  course_id: string;
  title: string;
  is_essay: boolean;
  class_id?: number;
  subject_id?: number;
  chapter_id?: number;
  lesson_id?: number;
  part_id?: number;
  resource_id?: number;
  mode?: number;
  allow_classes_id?: number[];
  image?: string;
  thumb_image?: string;
  modes?: number[];
  is_bk_essay?: boolean;
  level?: number;
  info?: {
    type?: number;
  };
  hidden_score?: boolean;
  attempt_limit?: number;
  content_size?: number;
  ma_can_dat?: number | string;
  ma_dinh_danh?: string;
  ma_dvkt1?: number | string;
  ma_dvkt2?: number | string;
};

export type UpdateContentCourseRequest = {
  /** ID metadata của bài giảng (h5p_content_id). */
  h5p_content_id: string;
  /** Tiêu đề bài giảng. */
  title?: string;
  /** Thứ tự hiển thị trong cùng một node (tăng dần, duy nhất). */
  stt?: number;
  /** Trạng thái xuất bản: true = Đã công bố, false = Nháp. */
  is_published?: boolean;
};
export type DeleteContentCourseRequest = {
  /** ID metadata của bài giảng (h5p_content_id). */
  h5p_content_id: string;
};

// ==== RESPONSE ====
export type GetCoursesResponse = {
  data: {
    h5p_courses: any[];
  };
};
export type CreateCourseResponse = object;
export type UpdateCourseResponse = object;
export type DeleteCourseResponse = object;
export type GetCourseDetailResponse = object;
export type GetStructureContentResponse = {
  items: LearningStructureType[];
};
export type CreateStructureContentResponse = {
  data: {
    learning_structure: LearningStructureType;
  };
};
export type UpdateStructureContentResponse = {
  data: {
    learning_structure: LearningStructureType;
  };
};
export type DeleteStructureContentResponse = object;
export type GetContentCourseResponse = {
  data: {
    h5p_contents: any[];
  };
};
export type CreateContentCourseResponse = {
  data: {
    h5p_content: {
      content_id: string;
    };
  };
};
export type UpdateContentCourseResponse = {
  data: {
    /**
     * Bản ghi metadata bài giảng sau khi PATCH (title / stt / is_published).
     * CONTRACT: BE trả dưới key `h5p_content` (đã đổi từ `h5p_course`).
     */
    h5p_content: {
      content_id?: string;
      title?: string;
      stt?: number;
      is_published?: boolean;
    };
  };
};
export type DeleteContentCourseResponse = object;

const GET_COURSES = `${ENDPOINT.V3}/h5p/courses`;
const CREATE_COURSES = `${ENDPOINT.V3}/h5p/courses`;
const UPDATE_COURSES = (id: number) => `${ENDPOINT.V3}/courses/${id}`;
const DELETE_COURSES = (id: number) => `${ENDPOINT.V3}/courses/${id}`;
const GET_COURSE_DETAIL = (id: number) => `${ENDPOINT.V3}/courses/${id}`;
const GET_STRUCTURE_CONTENT = (course_id: string) =>
  `${ENDPOINT.V3}/courses/${course_id}/learning_structures`;
const CREATE_STRUCTURE_CONTENT = (course_id: string) =>
  `${ENDPOINT.V3}/courses/${course_id}/learning_structures`;
const UPDATE_STRUCTURE_CONTENT = (course_id: string, structure_id: number) =>
  `${ENDPOINT.V3}/courses/${course_id}/learning_structures/${structure_id}`;
const DELETE_STRUCTURE_CONTENT = (course_id: string, structure_id: number) =>
  `${ENDPOINT.V3}/courses/${course_id}/learning_structures/${structure_id}`;
const GET_CONTENT_COURSE = `${ENDPOINT.V3}/h5p/contents`;
const CREATE_CONTENT_COURSE = `${ENDPOINT.V3}/h5p/contents`;
const UPDATE_CONTENT_COURSE = (id: string) =>
  `${ENDPOINT.V3}/h5p/contents/${id}`;
const DELETE_CONTENT_COURSE = (id: string) =>
  `${ENDPOINT.V3}/h5p/contents/${id}`;

type CoursesApiType = {
  getCourses: (
    params: GetCoursesApi["request"],
  ) => Promise<GetCoursesApi["response"]>;
  createCourse: (
    params: CreateCourseApi["request"],
  ) => Promise<CreateCourseApi["response"]>;
  updateCourse: (
    params: UpdateCourseApi["request"],
  ) => Promise<UpdateCourseApi["response"]>;
  deleteCourse: (
    params: DeleteCourseApi["request"],
  ) => Promise<DeleteCourseApi["response"]>;
  getCourseDetail: (
    params: GetCourseDetailApi["request"],
  ) => Promise<GetCourseDetailApi["response"]>;
  getStructureContent: (
    params: GetStructureContentApi["request"],
  ) => Promise<GetStructureContentApi["response"]>;
  createStructureContent: (
    params: CreateStructureContentApi["request"],
  ) => Promise<CreateStructureContentApi["response"]>;
  updateStructureContent: (
    params: UpdateStructureContentApi["request"],
  ) => Promise<UpdateStructureContentApi["response"]>;
  deleteStructureContent: (
    params: DeleteStructureContentApi["request"],
  ) => Promise<DeleteStructureContentApi["response"]>;
  getContentCourse: (
    params: GetContentCourseApi["request"],
  ) => Promise<GetContentCourseApi["response"]>;
  createContentCourse: (
    params: CreateContentCourseApi["request"],
  ) => Promise<CreateContentCourseApi["response"]>;
  updateContentCourse: (
    params: UpdateContentCourseApi["request"],
  ) => Promise<UpdateContentCourseApi["response"]>;
  deleteContentCourse: (
    params: DeleteContentCourseApi["request"],
  ) => Promise<DeleteContentCourseApi["response"]>;
};

const CoursesApi: CoursesApiType = {
  getCourses: async (params: GetCoursesApi["request"]) => {
    const options = {
      method: "GET",
    };
    const queryParams = pickDefined({
      page_id: params.page_id ?? 1,
      per_page: params.per_page ?? 10,
    });
    return ApiService.axiosRequest<GetCoursesApi["response"]>(
      GET_COURSES,
      options,
      queryParams,
    );
  },
  createCourse: async (params: CreateCourseApi["request"]) => {
    const body = {
      title: params.course_name,
      description: params.description,
    };
    const options = {
      method: "POST",
      data: JSON.stringify(body),
    };
    return ApiService.axiosRequest<CreateCourseApi["response"]>(
      CREATE_COURSES,
      options,
    );
  },
  updateCourse: async (params: UpdateCourseApi["request"]) => {
    const options = {
      method: "PATCH",
      data: JSON.stringify(params),
    };
    return ApiService.axiosRequest<UpdateCourseApi["response"]>(
      UPDATE_COURSES(params.course_id),
      options,
    );
  },
  deleteCourse: async (params: DeleteCourseApi["request"]) => {
    const options = {
      method: "DELETE",
    };
    return ApiService.axiosRequest<DeleteCourseApi["response"]>(
      DELETE_COURSES(params.course_id),
      options,
      params,
    );
  },
  getCourseDetail: async (params: GetCourseDetailApi["request"]) => {
    const options = {
      method: "GET",
    };
    return ApiService.axiosRequest<GetCourseDetailApi["response"]>(
      GET_COURSE_DETAIL(params.course_id),
      options,
    );
  },

  // learning structure
  getStructureContent: async (params: GetStructureContentApi["request"]) => {
    const options = {
      method: "GET",
    };
    const response = await ApiService.axiosRequest<{
      data: GetStructureContentApi["response"];
    }>(GET_STRUCTURE_CONTENT(params.course_id), options);
    return response.data;
  },
  createStructureContent: async (
    params: CreateStructureContentApi["request"],
  ) => {
    const options = {
      method: "POST",
      data: JSON.stringify(params),
    };
    return ApiService.axiosRequest<CreateStructureContentApi["response"]>(
      CREATE_STRUCTURE_CONTENT(params.course_id),
      options,
    );
  },
  updateStructureContent: async (
    params: UpdateStructureContentApi["request"],
  ) => {
    const options = {
      method: "PATCH",
      data: JSON.stringify(params),
    };
    return ApiService.axiosRequest<UpdateStructureContentApi["response"]>(
      UPDATE_STRUCTURE_CONTENT(params.course_id, params.structure_id),
      options,
    );
  },
  deleteStructureContent: async (
    params: DeleteStructureContentApi["request"],
  ) => {
    const options = {
      method: "DELETE",
    };
    return ApiService.axiosRequest<DeleteStructureContentApi["response"]>(
      DELETE_STRUCTURE_CONTENT(params.course_id, params.structure_id),
      options,
    );
  },
  getContentCourse: async (params: GetContentCourseApi["request"]) => {
    const options = {
      method: "GET",
    };
    return ApiService.axiosRequest<GetContentCourseApi["response"]>(
      GET_CONTENT_COURSE,
      options,
      params,
    );
  },
  createContentCourse: async (params: CreateContentCourseApi["request"]) => {
    const options = {
      method: "POST",
      data: JSON.stringify(params),
    };
    return ApiService.axiosRequest<CreateContentCourseApi["response"]>(
      CREATE_CONTENT_COURSE,
      options,
    );
  },
  updateContentCourse: async (params: UpdateContentCourseApi["request"]) => {
    const { h5p_content_id, ...rest } = params;
    // Chỉ gửi field có giá trị; field không gửi = BE giữ nguyên.
    const body = pickDefined(rest);
    const options = {
      method: "PATCH",
      data: JSON.stringify(body),
    };
    return ApiService.axiosRequest<UpdateContentCourseApi["response"]>(
      UPDATE_CONTENT_COURSE(h5p_content_id),
      options,
    );
  },
  deleteContentCourse: async (params: DeleteContentCourseApi["request"]) => {
    const options = {
      method: "DELETE",
    };
    return ApiService.axiosRequest<DeleteContentCourseApi["response"]>(
      DELETE_CONTENT_COURSE(params.h5p_content_id),
      options,
    );
  },
};

export default CoursesApi;

export { CoursesApi };
