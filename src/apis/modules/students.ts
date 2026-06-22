import { IApi, MultipleResponse, ItemsResponse } from "@/apis/types";
import { ENDPOINT } from "@/apis/base/api";
import ApiService from "@/apis/base/Api.service";
import { pickDefined } from "@/utils/object";

export interface Student {
  id: number;
  code: string;

  // Personal Information
  user_id: number;
  username: string;
  fullname: string;
  email: string;
  phone: string;
  gender: string;
  date_of_birth: string;
  address: string;
  identity_card: string;
  identity_card_issue_date: string;
  identity_card_issue_place: string;
  ministry_id: string;
  ethnicity: string;
  nationality: string;
  religion: string;
  marital_status: string;
  marital_status_display_name: string;
  gender_display_name: string;

  // Guardian Information
  father_name: string;
  father_phone: string;
  father_occupation: string;
  mother_name: string;
  mother_phone: string;
  mother_occupation: string;
  guardian_name: string;
  guardian_phone: string;
  guardian_relationship: string;
  guardian_address: string;

  // Academic Information
  admission_method:
    | "xet_tuyen"
    | "thi_tuyen"
    | "xet_hoc_ba"
    | "xet_tuyen_thang"
    | "other";
  admission_method_display_name: string;
  admission_quota: "dai_tra" | "chat_luong_cao" | "quoc_te" | "other";
  admission_quota_display_name: string;
  faculty_id: number;
  faculty_name: string;
  major_id: number;
  major_name: string;
  training_program_id: number;
  training_program_name: string;
  nominal_class_id: number;
  nominal_class_name: string;
  academic_year_id: number;
  academic_year_name?: string;
  enrollment_date: string;
  expected_graduation_date: string;
  actual_graduation_date: string | null;
  total_credits_earned: number;
  total_credits_required: number;
  gpa: number;
  academic_status:
    | "active"
    | "suspended"
    | "graduated"
    | "dropped_out"
    | "transferred_out"
    | "transferred_in";
  academic_status_display_name: string;
  student_type:
    | "regular"
    | "international"
    | "exchange"
    | "part_time"
    | "distance";
  student_type_display_name: string;
  enrollment_type: "first_time" | "transfer" | "readmission";
  enrollment_type_display_name: string;

  // System fields
  notes: string;
  status: "active" | "inactive";
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
  updated_by: number;
  updated_by_username: string;
}

// request
export type GetStudentsApi = IApi<GetStudentsRequest, GetStudentsResponse>;
export type GetStudentDetailApi = IApi<
  GetStudentDetailRequest,
  GetStudentDetailResponse
>;
export type CreateStudentApi = IApi<
  CreateStudentRequest,
  CreateStudentResponse
>;
export type UpdateStudentApi = IApi<
  UpdateStudentRequest,
  UpdateStudentResponse
>;
export type DeleteStudentApi = IApi<
  DeleteStudentRequest,
  DeleteStudentResponse
>;

// response
type GetStudentsResponse = ItemsResponse<Student>;
type GetStudentDetailResponse = Student;
type CreateStudentResponse = MultipleResponse<"students", Student>;
type UpdateStudentResponse = MultipleResponse<"students", Student>;
type DeleteStudentResponse = object;

// request
type GetStudentsRequest = {
  page_id?: number;
  per_page?: number | -1;
  name?: string;
  email?: string;
  code?: string;
  faculty_id?: number;
  major_id?: number;
  training_program?: string;
  academic_year?: string;
  nominal_class?: string;
  status?: string;
};

type GetStudentDetailRequest = {
  student_id: number;
};

type CreateStudentRequest = {
  students: {
    // Account Information
    username: string;
    password: string;
    role: "student";
    account_status: "active" | "inactive";

    // Personal Information
    fullname: string;
    date_of_birth: string;
    code: string;
    ministry_id: string;
    identity_card: string;
    gender: "male" | "female" | "other";
    identity_card_issue_date: string;
    identity_card_issue_place: string;
    phone: string;
    email: string;
    ethnicity: string;
    nationality: string;
    religion: string;
    address: string;
    ward: string;
    province: string;
    description: string;

    // Guardian Information
    father_name?: string;
    father_phone?: string;
    father_occupation?: string;
    mother_name?: string;
    mother_phone?: string;
    mother_occupation?: string;
    guardian_name?: string;
    guardian_phone?: string;
    guardian_relationship?: string;
    guardian_address?: string;

    // Academic Information
    admission_method?:
      | "xet_tuyen"
      | "thi_tuyen"
      | "xet_hoc_ba"
      | "xet_tuyen_thang"
      | "other";
    admission_quota?: "dai_tra" | "chat_luong_cao" | "quoc_te" | "other";
    faculty_id: number;
    major_id: number;
    training_program_id?: number;
    // training_program?: string; // Not in students table - from training_program join
    nominal_class_id?: number;
    // nominal_class?: string; // Not in students table - from nominal_class join
    academic_year_id?: number;
    // academic_year?: string; // Not in students table - from academic_year join
    enrollment_date: string;
    expected_graduation_date?: string;
    actual_graduation_date?: string;
    total_credits_earned?: number;
    total_credits_required?: number;
    gpa?: number;
    academic_status?:
      | "active"
      | "suspended"
      | "graduated"
      | "dropped_out"
      | "transferred_out"
      | "transferred_in";
    student_type?:
      | "regular"
      | "international"
      | "exchange"
      | "part_time"
      | "distance";
    enrollment_type?: "first_time" | "transfer" | "readmission";

    // System fields
    notes?: string;
    status?: "active" | "inactive";
  }[];
};

type UpdateStudentRequest = {
  student_id: number;
  // Account Information
  username?: string;
  password?: string;
  role: "student";
  account_status?: "active" | "inactive";

  // Personal Information
  fullname?: string;
  date_of_birth?: string;
  code?: string;
  ministry_id?: string;
  identity_card?: string;
  gender?: "male" | "female" | "other";
  identity_card_issue_date?: string;
  identity_card_issue_place?: string;
  phone?: string;
  email?: string;
  ethnicity?: string;
  nationality?: string;
  religion?: string;
  address?: string;
  ward?: string;
  province?: string;
  description?: string;

  // Guardian Information
  father_name?: string;
  father_phone?: string;
  father_occupation?: string;
  mother_name?: string;
  mother_phone?: string;
  mother_occupation?: string;
  guardian_name?: string;
  guardian_phone?: string;
  guardian_relationship?: string;
  guardian_address?: string;

  // Academic Information
  admission_method?:
    | "xet_tuyen"
    | "thi_tuyen"
    | "xet_hoc_ba"
    | "xet_tuyen_thang"
    | "other";
  admission_quota?: "dai_tra" | "chat_luong_cao" | "quoc_te" | "other";
  faculty_id?: number;
  major_id?: number;
  training_program_id?: number;
  // training_program?: string; // Not in students table - from training_program join
  nominal_class_id?: number;
  // nominal_class?: string; // Not in students table - from nominal_class join
  academic_year_id?: number;
  // academic_year?: string; // Not in students table - from academic_year join
  enrollment_date?: string;
  expected_graduation_date?: string;
  actual_graduation_date?: string;
  total_credits_earned?: number;
  total_credits_required?: number;
  gpa?: number;
  academic_status?:
    | "active"
    | "suspended"
    | "graduated"
    | "dropped_out"
    | "transferred_out"
    | "transferred_in";
  student_type?:
    | "regular"
    | "international"
    | "exchange"
    | "part_time"
    | "distance";
  enrollment_type?: "first_time" | "transfer" | "readmission";

  // System fields
  notes?: string;
  status?: "active" | "inactive";
};

type DeleteStudentRequest = {
  student_id: number;
};

const GET_STUDENTS = `${ENDPOINT.V3}/students`;
const GET_STUDENTS_DETAIL = `${ENDPOINT.V3}/students/:id`;
const CREATE_STUDENTS = `${ENDPOINT.V3}/students`;
const UPDATE_STUDENTS = `${ENDPOINT.V3}/students/:id`;
const DELETE_STUDENTS = `${ENDPOINT.V3}/students/:id`;

const StudentApi = {
  getStudents: async (params: GetStudentsApi["request"]) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      page_id: params.page_id ?? 1,
      per_page: params.per_page ?? 20,
      name: params.name,
      email: params.email,
      code: params.code,
      faculty_id: params.faculty_id,
      major_id: params.major_id,
      training_program: params.training_program,
      academic_year: params.academic_year,
      nominal_class: params.nominal_class,
      status: params.status,
    });

    const url = GET_STUDENTS;
    const res = await ApiService.axiosRequest<{
      data: GetStudentsApi["response"];
    }>(url, options, queryParams);
    return res.data;
  },

  getStudentDetail: (params: GetStudentDetailApi["request"]) => {
    const options = {
      method: "GET",
    };

    const url = GET_STUDENTS_DETAIL;
    return ApiService.axiosRequest<GetStudentDetailApi["response"]>(
      url.replace(":id", params.student_id.toString()),
      options,
      undefined,
    );
  },

  createStudent: (payload: CreateStudentApi["request"]) => {
    const options = {
      method: "POST",
      data: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
    };

    const url = CREATE_STUDENTS;
    return ApiService.axiosRequest<{
      data: CreateStudentApi["response"];
    }>(url, options, undefined);
  },

  updateStudent: (payload: UpdateStudentApi["request"]) => {
    if (!payload.student_id) {
      throw new Error("Student ID is required for update");
    }

    // The BE route is PATCH /v3/students/:id. axios reads the request body from
    // `data` (not `body`), so the previous PUT + `body` sent no JSON at all and
    // missed the route entirely — student edits silently did nothing.
    const options = {
      method: "PATCH",
      data: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
    };

    const url = UPDATE_STUDENTS;
    return ApiService.axiosRequest<UpdateStudentApi["response"]>(
      url.replace(":id", payload.student_id.toString()),
      options,
      undefined,
    );
  },

  deleteStudent: (payload: DeleteStudentApi["request"]) => {
    const options = {
      method: "DELETE",
    };

    const url = DELETE_STUDENTS;
    return ApiService.axiosRequest<DeleteStudentApi["response"]>(
      url.replace(":id", payload.student_id.toString()),
      options,
      payload,
    );
  },
};

export default StudentApi;

export { StudentApi };
