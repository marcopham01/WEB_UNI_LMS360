export interface ResponseList<T> {
  data: {
    records: Array<T>;
  };
}

export interface ResponseRecord<T> {
  data: {
    record: T;
  };
}

export interface ResponseCount {
  data: {
    total: number;
  };
}

export type ResponseAdon = {
  updated_at: string;
  created_at: string;
};

export type ResponseId = {
  id: number;
};

export type FileResponse = {
  id: number;
  file_path: string;
  file_name: string;
};

export type MultipleResponse<K extends string, T> = {
  failed_count: number;
  failed_items?: {
    index: number;
    message: string;
  }[];
  success_count: number;
} & {
  [key in K]: T[];
};

export type PaginationResponse<K extends string, T> = {
  [key in K]: T[];
} & {
  pagination: Pagination;
};

export interface Pagination {
  page_id: number;
  per_page: number;
  total: number;
}

// --- Standardized backend list envelope ---
// Backend list endpoints respond with:
// { data: { items: T[], meta: { pagination: { page, per_page, total, total_pages } } } }
export interface MetaPagination {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface ItemsResponse<T> {
  items: T[];
  meta: {
    pagination: MetaPagination;
  };
}

export interface IApi<Request, Response> {
  request: Request;
  response: Response;
}

// --- Backend error shape ---
// Backend always responds with: { errors: [{ code, message, detail? }] }
export interface ApiErrorItem {
  code: string;
  message: string;
  detail?: Record<string, string>;
}

export interface ApiErrorResponse {
  errors: ApiErrorItem[];
}
