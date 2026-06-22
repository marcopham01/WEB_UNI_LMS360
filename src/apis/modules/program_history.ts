import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export interface ProgramHistory {
  id: number;
  student_id: number;
  from_program_id?: number;
  from_program_name?: string;
  to_program_id: number;
  to_program_name?: string;
  to_nominal_class_id: number;
  to_nominal_class_name?: string;
  effective_date: string;
  decision_no: string;
  reason: string;
  created_at: string;
  updated_at: string;
}

export interface TransferProgramBody {
  to_program_id: number;
  to_nominal_class_id: number;
  effective_date: string;
  decision_no: string;
  reason: string;
}

const cfg = { showError: true, showWarn: true } as const;

export const programHistoryApi = {
  list: (studentId: number | string) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/program_history`,
      { method: "GET" },
      {},
      cfg,
    ),
  transfer: (studentId: number | string, body: TransferProgramBody) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/transfer_program`,
      { method: "POST", data: body },
      {},
      cfg,
    ),
};
