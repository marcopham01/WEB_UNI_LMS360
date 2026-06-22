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

const STATUS_LABEL: Record<string, string> = {
  open: "Đang mở",
  closed: "Đã đóng",
  cancelled: "Đã hủy",
};

const STATUS_COLOR: Record<string, string> = {
  open: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  closed: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

interface CourseTabProps {
  nominalClassId: number;
}

const CourseTab: React.FC<CourseTabProps> = ({ nominalClassId }) => {
  // Fetch with high per_page; old binary ignores nominal_class_id param so we filter client-side
  const { data, isLoading } = useQuery({
    queryKey: ["nominal-class-course-sections", nominalClassId],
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
  // Client-side filter for compatibility with old binary (server filter added in new binary)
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Lớp học phần</h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          Tổng: {sections.length} lớp học phần
        </span>
      </div>

      {sections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <svg className="mb-4 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <p className="text-sm">Chưa có lớp học phần nào được gán cho lớp này</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {["#", "Mã LHP", "Tên học phần", "TC", "Học kỳ", "Giảng viên", "Sĩ số", "Trạng thái"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
              {sections.map((s, idx) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="px-4 py-3 text-sm text-gray-500">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{s.code || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                    {s.subject_name || s.subject_code || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 text-center">
                    {s.credits ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{s.semester_code || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{s.lecturer_name || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {s.enrolled_count ?? 0} / {s.max_capacity ?? 0}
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
      )}
    </div>
  );
};

export default CourseTab;
