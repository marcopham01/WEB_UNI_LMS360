import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { pickDefined } from "@/utils/object";
import { createCrudApi } from "./crud_api_factory";

export interface CourseSection {
  id: number;
  subject_id: number;
  semester_id: number;
  code: string;
  lecturer_id: number;
  max_capacity: number;
  status: "open" | "closed" | "cancelled";
  created_at: string;
  updated_at: string;
}

/**
 * Enriched list row returned by `GET /gd/v3/course_sections` (A2 contract).
 * Each item carries denormalized subject / semester / lecturer fields so the
 * card UI does not need a second round-trip.
 */
export interface CourseSectionListItem extends CourseSection {
  subject_name?: string;
  subject_code?: string;
  credits?: number;
  enrolled_count?: number;
  semester_code?: string;
  lecturer_name?: string;
}

export interface CourseSectionListParams {
  lecturer_id?: number | string;
  semester_id?: number | string;
  subject_id?: number | string;
  status?: CourseSection["status"];
  keyword?: string;
  page?: number;
  per_page?: number;
}

/** Shadow h5p_course resolved/created for a course_section's authoring (Học liệu). */
export interface CourseSectionMaterials {
  /** Dashed UUID — the course_id the learning_structures + H5P content APIs expect. */
  course_id: string;
  /** Backend sends the same dashed UUID as course_id (not a numeric id). */
  id: string;
  title: string;
  course_section_id: number;
}

/** One student's row in the class-progress board (C4, BR-TL-03). */
export interface ClassProgressStudent {
  student_id: number;
  user_id: number;
  student_name: string;
  student_code: string;
  /** Number of published lessons this student has completed. */
  completed: number;
  /** Completion ratio in percent (0–100). */
  percent: number;
}

/** Aggregated class progress returned by `GET /gd/v3/course_sections/{id}/progress`. */
export interface ClassProgress {
  /** Total published lessons (the denominator for every student's percent). */
  total: number;
  students: ClassProgressStudent[];
}

const crud = createCrudApi<CourseSection>("course_sections");

/**
 * Resolve-or-create the shadow H5P course for a course_section.
 * The axios interceptor returns the HTTP body `{ data: {...} }`; we return
 * `res.data` (the inner object) — a single unwrap, not a double-unwrap.
 */
async function getMaterials(
  sectionId: number | string,
): Promise<CourseSectionMaterials> {
  const res = await ApiService.axiosRequest<{ data: CourseSectionMaterials }>(
    `${ENDPOINT.V3}/course_sections/${sectionId}/materials`,
    { method: "GET" },
    {},
    { showError: true, showWarn: true },
  );
  return res.data;
}

/**
 * Typed list against `GET /gd/v3/course_sections` (A2 enriched contract).
 * The axios interceptor returns the HTTP body `{ data: { items, meta } }`;
 * we unwrap to the `items[]` array of enriched rows.
 */
async function listSections(
  params: CourseSectionListParams = {},
): Promise<CourseSectionListItem[]> {
  const res = await ApiService.axiosRequest<{
    data?: { items?: CourseSectionListItem[]; list?: CourseSectionListItem[] };
    items?: CourseSectionListItem[];
  }>(
    `${ENDPOINT.V3}/course_sections`,
    { method: "GET" },
    pickDefined({ page: 1, per_page: 20, ...params }),
    { showError: true, showWarn: true },
  );
  const root = (res?.data ?? res) as {
    items?: CourseSectionListItem[];
    list?: CourseSectionListItem[];
  };
  return root.items ?? root.list ?? [];
}

/**
 * Aggregated class progress for a course_section (C4 — bảng tiến độ lớp cho GV).
 * RBAC enforced server-side: only the section's lecturer / faculty / admin may read.
 * The axios interceptor returns the HTTP body `{ data: { total, students } }`;
 * we unwrap to the inner `{ total, students }` object.
 */
async function getClassProgress(
  sectionId: number | string,
): Promise<ClassProgress> {
  const res = await ApiService.axiosRequest<{
    data?: ClassProgress;
    total?: number;
    students?: ClassProgressStudent[];
  }>(
    `${ENDPOINT.V3}/course_sections/${sectionId}/progress`,
    { method: "GET" },
    {},
    { showError: true, showWarn: true },
  );
  const root = (res?.data ?? res) as Partial<ClassProgress>;
  return {
    total: root.total ?? 0,
    students: root.students ?? [],
  };
}

export const courseSectionApi = {
  ...crud,
  getMaterials,
  listSections,
  getClassProgress,
};
