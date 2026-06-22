import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export interface EligibleStudent {
  student_id: number;
  student_code: string;
  student_name: string;
  faculty_name: string;
  major_name: string;
  cumulative_gpa: number;
  total_credits_earned: number;
  is_reviewed: boolean;
  is_confirmed: boolean;
}

export interface GraduationReview {
  student_id: number;
  student_name: string;
  reviewed_at: string | null;
  confirmed_at: string | null;
  status: "pending" | "reviewed" | "confirmed";
  note: string;
}

const cfg = { showError: true, showWarn: true } as const;

export const graduationApi = {
  listEligible: (): Promise<any> =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/graduation_reviews/eligible`,
      { method: "GET" },
      {},
      cfg,
    ),

  getReview: (studentId: number | string): Promise<any> =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/graduation_review`,
      { method: "GET" },
      {},
      cfg,
    ),

  submitReview: (studentId: number | string, body: { note?: string } = {}): Promise<any> =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/graduation_review`,
      { method: "POST", data: body },
      {},
      cfg,
    ),

  confirm: (studentId: number | string, body: { note?: string } = {}): Promise<any> =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/graduation_confirm`,
      { method: "POST", data: body },
      {},
      cfg,
    ),
};
