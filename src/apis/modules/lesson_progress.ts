import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

/**
 * Tiến độ & hoàn thành Bài học (docs/11 — MVP). Backend: module university,
 * prefix `gd/v3`, role adminEduSchool (MVP: admin/GV đóng vai người học).
 *
 *   GET    gd/v3/courses/:course_id/progress
 *   POST   gd/v3/courses/:course_id/lessons/:structure_id/complete
 *   DELETE gd/v3/courses/:course_id/lessons/:structure_id/complete
 */

/** Trạng thái hoàn thành của 1 Bài cho user hiện tại. */
export interface LessonProgressItem {
  structure_id: number;
  chapter_id: number;
  completed: boolean;
}

export interface CourseProgress {
  total: number;
  completed: number;
  percent: number;
  /** null khi đã hoàn thành hết (hoặc khóa rỗng). */
  first_incomplete_structure_id: number | null;
  lessons: LessonProgressItem[];
}

const PROGRESS = (courseId: string) =>
  `${ENDPOINT.V3}/courses/${courseId}/progress`;
const COMPLETE = (courseId: string, structureId: number | string) =>
  `${ENDPOINT.V3}/courses/${courseId}/lessons/${structureId}/complete`;

async function getProgress(courseId: string): Promise<CourseProgress> {
  const res = await ApiService.axiosRequest<{ data: CourseProgress }>(
    PROGRESS(courseId),
    { method: "GET" },
  );
  return res.data;
}

async function markComplete(courseId: string, structureId: number | string) {
  return ApiService.axiosRequest(COMPLETE(courseId, structureId), {
    method: "POST",
    data: JSON.stringify({}),
  });
}

async function unmarkComplete(courseId: string, structureId: number | string) {
  return ApiService.axiosRequest(COMPLETE(courseId, structureId), {
    method: "DELETE",
  });
}

export const lessonProgressApi = {
  getProgress,
  markComplete,
  unmarkComplete,
};

export default lessonProgressApi;
