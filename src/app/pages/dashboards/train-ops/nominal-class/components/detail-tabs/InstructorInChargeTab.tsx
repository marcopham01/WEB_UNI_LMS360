import React from "react";
import { useQuery } from "@tanstack/react-query";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

interface LecturerItem {
  id: number;
  employee_code: string;
  user_fullname: string;
  user_email: string;
  user_phone: string;
  faculty_name: string;
  position: string | null;
  academic_title: string | null;
  academic_degree: string | null;
  status: string;
}

interface InstructorInChargeTabProps {
  nominalClass: any;
}

const InstructorInChargeTab: React.FC<InstructorInChargeTabProps> = ({ nominalClass }) => {
  // faculty_id available in new binary; fallback to major_id for lecturer filter
  const facultyId: number = nominalClass?.faculty_id ?? 0;
  const majorId: number = nominalClass?.major_id ?? 0;
  const canLoad = facultyId > 0 || majorId > 0;

  const queryParams = facultyId > 0
    ? { faculty_id: facultyId, per_page: 50 }
    : { major_id: majorId, per_page: 50 };

  const { data, isLoading } = useQuery({
    queryKey: ["nominal-class-lecturers", facultyId, majorId],
    queryFn: async () => {
      const res = await ApiService.axiosRequest(
        `${ENDPOINT.V3}/lecturers`,
        { method: "GET" },
        queryParams,
        { showError: true, showWarn: true },
      );
      return res;
    },
    enabled: canLoad,
  });

  const lecturers: LecturerItem[] = (data as any)?.data?.items ?? [];

  if (!canLoad) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <svg className="mb-4 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <p className="text-sm">Lớp chưa được gán ngành / khoa</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  const scopeLabel = facultyId > 0
    ? `Khoa: ${nominalClass?.faculty_name || facultyId}`
    : `Ngành: ${nominalClass?.major_name || majorId}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Giảng viên phụ trách</h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {lecturers.length} giảng viên — {scopeLabel}
        </span>
      </div>

      {lecturers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <svg className="mb-4 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <p className="text-sm">Chưa có giảng viên nào trong {facultyId > 0 ? "khoa" : "ngành"} này</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {["#", "Mã GV", "Họ và tên", "Email", "Chức vụ", "Học hàm / Học vị", "Trạng thái"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
              {lecturers.map((lec, idx) => (
                <tr key={lec.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-4 py-3 text-sm text-gray-500">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{lec.employee_code || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{lec.user_fullname || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{lec.user_email || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{lec.position || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {[lec.academic_title, lec.academic_degree].filter(Boolean).join(" / ") || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      lec.status === "active"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                    }`}>
                      {lec.status === "active" ? "Đang dạy" : lec.status || "-"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InstructorInChargeTab;
