import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export interface TranscriptSubject {
  subject_code: string;
  subject_name: string;
  credits: number;
  semester_name: string;
  score: number | null;
  letter_grade: string;
  grade_point: number | null;
  is_pass: boolean;
  counts_gpa: boolean;
}

export interface TermGpa {
  semester_id: number;
  semester_name: string;
  term_gpa: number;
  cumulative_gpa: number;
  credits_earned: number;
  credits_attempted: number;
  subjects: TranscriptSubject[];
}

export interface Transcript {
  student_id: number;
  student_name: string;
  student_code: string;
  cumulative_gpa: number;
  total_credits_earned: number;
  terms: TermGpa[];
}

const cfg = { showError: true, showWarn: true } as const;

export const transcriptApi = {
  getTranscript: (studentId: number | string): Promise<any> =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/transcript`,
      { method: "GET" },
      {},
      cfg,
    ),

  recomputeGpa: (studentId: number | string): Promise<any> =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/recompute_gpa`,
      { method: "POST" },
      {},
      cfg,
    ),
};
