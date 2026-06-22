import React from "react";
import { useQuery } from "@tanstack/react-query";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

interface CourseSectionItem {
  id: number;
  code: string;
  subject_name: string;
  subject_code: string;
  credits: number;
  semester_code: string;
  lecturer_name: string;
  max_capacity: number;
  enrolled_count: number;
  status: string;
  target_nominal_class_id?: number;
}

const STATUS_COLOR: Record<string, string> = {
  open: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-700",
  cancelled: "bg-red-100 text-red-800",
};

const STATUS_LABEL: Record<string, string> = {
  open: "Đang mở",
  closed: "Đã đóng",
  cancelled: "Đã hủy",
};

interface ScheduleTabProps {
  nominalClassId: number;
}

const ScheduleTab: React.FC<ScheduleTabProps> = ({ nominalClassId }) => {
  const { data, isLoading } = useQuery({
    queryKey: ["nominal-class-schedule", nominalClassId],
    queryFn: async () => {
      const res = await ApiService.axiosRequest(
        `${ENDPOINT.V3}/course_sections`,
        { method: "GET" },
        { nominal_class_id: nominalClassId, per_page: 100 },
        { showError: true, showWarn: true },
      );
      return res;
    },
    enabled: nominalClassId > 0,
  });

  const allSections: CourseSectionItem[] = (data as any)?.data?.items ?? [];
  const sections = allSections.filter(
    (s) => !s.target_nominal_class_id || s.target_nominal_class_id === nominalClassId,
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  if (sections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <svg className="mb-4 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-sm">Chưa có lịch học nào được phân công cho lớp này</p>
      </div>
    );
  }

  // Group by semester_code
  const grouped = sections.reduce<Record<string, CourseSectionItem[]>>((acc, s) => {
    const key = s.semester_code || "Chưa phân học kỳ";
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {});

  const semesterKeys = Object.keys(grouped).sort();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Lịch học</h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {semesterKeys.length} học kỳ · {sections.length} môn học
        </span>
      </div>

      {semesterKeys.map((sem) => (
        <div key={sem} className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Semester header */}
          <div className="bg-blue-50 dark:bg-blue-900/30 px-4 py-3 flex items-center gap-2">
            <svg className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="font-semibold text-blue-700 dark:text-blue-300">{sem}</span>
            <span className="ml-auto text-xs text-blue-500 dark:text-blue-400">
              {grouped[sem].length} môn · {grouped[sem].reduce((s, c) => s + (c.credits ?? 0), 0)} tín chỉ
            </span>
          </div>

          {/* Courses in this semester */}
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {["#", "Mã LHP", "Học phần", "TC", "Giảng viên", "Sĩ số", "Trạng thái"].map((h) => (
                  <th key={h} className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-700 dark:bg-gray-900">
              {grouped[sem].map((s, idx) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-4 py-3 text-sm text-gray-500">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm font-mono font-medium text-gray-900 dark:text-white">{s.code || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{s.subject_name || s.subject_code || "-"}</td>
                  <td className="px-4 py-3 text-sm text-center text-gray-500">{s.credits ?? "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{s.lecturer_name || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {s.enrolled_count ?? 0}/{s.max_capacity ?? 0}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLOR[s.status] ?? "bg-gray-100 text-gray-700"}`}>
                      {STATUS_LABEL[s.status] ?? s.status ?? "-"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};

export default ScheduleTab;
