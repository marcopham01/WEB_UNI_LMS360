import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

interface StudentItem {
  id: number;
  code: string;
  fullname: string;
  email: string;
  phone: string;
  gpa: number | null;
  academic_status: string;
  academic_status_display_name: string;
  enrollment_date: string | null;
  status: string;
}

const ACADEMIC_STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  suspended: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  graduated: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  expelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  transferred: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

interface GeneralActivityTabProps {
  nominalClassId: number;
}

const GeneralActivityTab: React.FC<GeneralActivityTabProps> = ({ nominalClassId }) => {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["nominal-class-activity-students", nominalClassId],
    queryFn: async () => {
      const res = await ApiService.axiosRequest(
        `${ENDPOINT.V3}/students`,
        { method: "GET" },
        { nominal_class_id: nominalClassId, per_page: -1 },
        { showError: true, showWarn: true },
      );
      return res;
    },
    enabled: nominalClassId > 0,
  });

  const students: StudentItem[] = (data as any)?.data?.items ?? [];
  const filtered = students.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.fullname?.toLowerCase().includes(q) ||
      s.code?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q)
    );
  });

  // Activity stats
  const activeCount = students.filter((s) => s.academic_status === "active").length;
  const suspendedCount = students.filter((s) => s.academic_status === "suspended").length;
  const gpas = students.filter((s) => s.gpa != null).map((s) => s.gpa as number);
  const avgGpa = gpas.length > 0 ? (gpas.reduce((a, b) => a + b, 0) / gpas.length).toFixed(2) : "-";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Hoạt động chung</h2>

      {/* Activity summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20">
          <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{students.length}</p>
          <p className="text-xs text-gray-500">Tổng sinh viên</p>
        </div>
        <div className="rounded-lg border border-green-100 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/20">
          <p className="text-2xl font-bold text-green-700 dark:text-green-300">{activeCount}</p>
          <p className="text-xs text-gray-500">Đang học</p>
        </div>
        <div className="rounded-lg border border-yellow-100 bg-yellow-50 p-3 dark:border-yellow-800 dark:bg-yellow-900/20">
          <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{suspendedCount}</p>
          <p className="text-xs text-gray-500">Tạm nghỉ</p>
        </div>
        <div className="rounded-lg border border-purple-100 bg-purple-50 p-3 dark:border-purple-800 dark:bg-purple-900/20">
          <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{avgGpa}</p>
          <p className="text-xs text-gray-500">GPA trung bình</p>
        </div>
      </div>

      {/* Search */}
      {students.length > 0 && (
        <div className="relative">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, mã SV, email..."
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm focus:border-blue-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
        </div>
      )}

      {/* Student activity list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <svg className="mb-4 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
          </svg>
          <p className="text-sm">{search ? "Không tìm thấy sinh viên phù hợp" : "Chưa có sinh viên trong lớp"}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {["#", "Mã SV", "Họ và tên", "Email", "SĐT", "GPA", "Tình trạng học tập"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
              {filtered.map((s, idx) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-4 py-3 text-sm text-gray-500">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{s.code || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{s.fullname || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{s.email || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{s.phone || "-"}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                    {s.gpa != null ? s.gpa.toFixed(2) : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${ACADEMIC_STATUS_COLORS[s.academic_status] ?? "bg-gray-100 text-gray-700"}`}>
                      {s.academic_status_display_name || s.academic_status || "-"}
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

export default GeneralActivityTab;
