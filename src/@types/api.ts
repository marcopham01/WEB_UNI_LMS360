export interface ApiError {
  status?: number;
  message: string;
  code?: string | number;
  errors?: Array<{ field?: string; message: string }>;
  cause?: unknown;
}
