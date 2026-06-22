import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

const cfg = { showError: true } as const;

export interface Enrollment {
  id: number;
  student_id: number;
  course_section_id: number;
  status: string;
  created_at: string;
  updated_at: string;
}

const V3 = ENDPOINT.V3;

export const enrollmentApi = {
  listBySectionId: (sectionId: number | string, params: Record<string, unknown> = {}) =>
    ApiService.axiosRequest(
      `${V3}/course_sections/${sectionId}/enrollments`,
      { method: "GET" },
      { page: 1, per_page: 50, ...params },
      cfg,
    ),

  listByStudentId: (studentId: number | string, params: Record<string, unknown> = {}) =>
    ApiService.axiosRequest(
      `${V3}/students/${studentId}/enrollments`,
      { method: "GET" },
      { page: 1, per_page: 50, ...params },
      cfg,
    ),

  enroll: (body: { student_id: number; course_section_id: number }) =>
    ApiService.axiosRequest(`${V3}/enrollments`, { method: "POST", data: body }, {}, cfg),

  withdraw: (enrollmentId: number | string) =>
    ApiService.axiosRequest(
      `${V3}/enrollments/${enrollmentId}/withdraw`,
      { method: "POST" },
      {},
      cfg,
    ),
};
