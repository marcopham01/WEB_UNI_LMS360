import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

export interface CreditTransfer {
  id: number;
  student_id: number;
  subject_id: number;
  subject_name?: string;
  source_desc: string;
  credits_recognized: number;
  decision_no: string;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCreditTransferBody {
  subject_id: number;
  source_desc: string;
  credits_recognized: number;
  decision_no: string;
  note?: string;
}

const cfg = { showError: true, showWarn: true } as const;

export const creditTransfersApi = {
  list: (studentId: number | string) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/credit_transfers`,
      { method: "GET" },
      {},
      cfg,
    ),
  create: (studentId: number | string, body: CreateCreditTransferBody) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/students/${studentId}/credit_transfers`,
      { method: "POST", data: body },
      {},
      cfg,
    ),
  remove: (id: number | string) =>
    ApiService.axiosRequest(
      `${ENDPOINT.V3}/credit_transfers/${id}`,
      { method: "DELETE" },
      {},
      cfg,
    ),
};
