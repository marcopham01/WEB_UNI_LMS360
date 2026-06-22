import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { pickDefined } from "@/utils/object";

/**
 * "Tài liệu số" — uploaded learning materials (PDF/doc/image/video/…) attached
 * to an H5P course (and optionally a specific lesson/part).
 *
 * Backend module: exam, prefix `gd/v3`. The V2 endpoints persist to the
 * `h5p_contents` table with `type = 1` (tài liệu) — NOT the legacy `h5p_docs`
 * table. The list endpoint sorts by `type asc, part_id asc, stt asc` and
 * returns presigned, directly-openable `uri`s.
 *
 *   GET    gd/v3/h5p/docs_v2            (listH5pDocHandlerV2)  → { data: { h5p_contents } }
 *   POST   gd/v3/h5p/docs_v2            (createH5pDocHandlerV2)
 *   PATCH  gd/v3/h5p/docs_v2/:id        (updateH5pDocHandlerV2)
 *   DELETE gd/v3/h5p/docs_v2/:id        (deleteH5pDocHandlerV2)
 */

/** One uploaded document as returned by the V2 list endpoint. */
export interface H5pDoc {
  id: string;
  title: string;
  uri: string;
  course_id: string;
  chapter_id: number;
  lesson_id: number;
  part_id: number;
  user_id: number;
  username?: string;
  /** 0 = bài giảng, 1 = tài liệu (these rows are always 1). */
  type: number;
  /** 0 = file thường, 1 = scorm. */
  doc_type: number;
  content_size: number;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ListH5pDocsParams {
  course_id: string;
  part_id?: number;
  /** Backend list params are required; sensible defaults applied below. */
  page_id?: number;
  per_page?: number;
}

/**
 * Create payload. NOTE (load-bearing): the backend binds `files` / `file_names`
 * into Go `map[string]any` and iterates them by string key, using
 * `parseInt(key)` to index the `content_size` ARRAY. Therefore `files` and
 * `file_names` MUST be objects keyed "0","1",… and aligned with `content_size`.
 * We create one document per file, so each call sends a single-entry object.
 */
export interface CreateH5pDocBody {
  uri: string;
  title?: string;
  course_id: string;
  chapter_id?: number;
  lesson_id?: number;
  part_id?: number;
  files: Record<string, string>;
  file_names: Record<string, string>;
  content_size: number[];
  modes?: number[];
  doc_type?: number;
}

export interface UpdateH5pDocBody {
  uri?: string;
  title?: string;
  chapter_id?: number;
  lesson_id?: number;
  part_id?: number;
  files?: Record<string, string>;
  file_names?: Record<string, string>;
  modes?: number[];
}

const DOCS_V2 = `${ENDPOINT.V3}/h5p/docs_v2`;
const DOCS_V2_ID = (id: string) => `${ENDPOINT.V3}/h5p/docs_v2/${id}`;

async function list(params: ListH5pDocsParams): Promise<H5pDoc[]> {
  const queryParams = pickDefined({
    course_id: params.course_id,
    part_id: params.part_id,
    page_id: params.page_id ?? 1,
    per_page: params.per_page ?? -1,
  });
  const res = await ApiService.axiosRequest<{
    data: { h5p_contents: H5pDoc[] | null };
  }>(DOCS_V2, { method: "GET" }, queryParams);
  return res.data?.h5p_contents ?? [];
}

async function create(body: CreateH5pDocBody) {
  return ApiService.axiosRequest(DOCS_V2, {
    method: "POST",
    data: JSON.stringify(body),
  });
}

async function update(id: string, body: UpdateH5pDocBody) {
  return ApiService.axiosRequest(DOCS_V2_ID(id), {
    method: "PATCH",
    data: JSON.stringify(body),
  });
}

async function remove(id: string) {
  return ApiService.axiosRequest(DOCS_V2_ID(id), { method: "DELETE" });
}

export const h5pDocsApi = {
  list,
  create,
  update,
  remove,
};

export default h5pDocsApi;
