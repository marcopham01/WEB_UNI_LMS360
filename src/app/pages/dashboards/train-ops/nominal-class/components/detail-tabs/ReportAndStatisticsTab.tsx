import React from "react";
import { useQuery } from "@tanstack/react-query";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

interface StudentItem {
  id: number;
  code: string;
  fullname: string;
  gpa: number | null;
  academic_status: string;
  academic_status_display_name: string;
  gender?: string;
}

interface CourseSectionItem {
  id: number;
  code: string;
  subject_name: string;
  subject_code: string;
  credits: number;
  semester_code: string;
  max_capacity: number;
  enrolled_count: number;
  status: string;
  target_nominal_class_id?: number;
}

interface ReportAndStatisticsTabProps {
  nominalClassId: number;
  nominalClass?: any;
}

const StatCard: React.FC<{ label: string; value: string | number; sub?: string; color: string }> = ({
  label, value, sub, color,
}) => (
  <div className={`rounded-xl border border-${color}-100 bg-${color}-50 p-4 dark:border-${color}-800 dark:bg-${color}-900/20`}>
    <p className={`text-3xl font-bold text-${color}-700 dark:text-${color}-300`}>{value}</p>
    <p className="mt-1 text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
    {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
  </div>
);

const ReportAndStatisticsTab: React.FC<ReportAndStatisticsTabProps> = ({ nominalClassId, nominalClass }) => {
  const { data: studentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ["nominal-class-report-students", nominalClassId],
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

  const { data: sectionsData, isLoading: sectionsLoading } = useQuery({
    queryKey: ["nominal-class-report-sections", nominalClassId],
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

  const isLoading = studentsLoading || sectionsLoading;
  const students: StudentItem[] = (studentsData as any)?.data?.items ?? [];
  const allSections: CourseSectionItem[] = (sectionsData as any)?.data?.items ?? [];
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

  // ─── Student stats ───────────────────────────────────────────────
  const activeStudents = students.filter((s) => s.academic_status === "active").length;
  const gpas = students.map((s) => s.gpa).filter((g): g is number => g != null);
  const avgGpa = gpas.length > 0 ? (gpas.reduce((a, b) => a + b, 0) / gpas.length).toFixed(2) : "-";
  const maxGpa = gpas.length > 0 ? Math.max(...gpas).toFixed(2) : "-";
  const minGpa = gpas.length > 0 ? Math.min(...gpas).toFixed(2) : "-";

  // GPA distribution bands
  const gpaBands = [
    { label: "Xuất sắc (≥3.6)", count: gpas.filter((g) => g >= 3.6).length, color: "bg-green-500" },
    { label: "Giỏi (3.2–3.6)", count: gpas.filter((g) => g >= 3.2 && g < 3.6).length, color: "bg-blue-500" },
    { label: "Khá (2.5–3.2)", count: gpas.filter((g) => g >= 2.5 && g < 3.2).length, color: "bg-yellow-500" },
    { label: "TB (2.0–2.5)", count: gpas.filter((g) => g >= 2.0 && g < 2.5).length, color: "bg-orange-400" },
    { label: "Yếu (<2.0)", count: gpas.filter((g) => g < 2.0).length, color: "bg-red-400" },
  ];

  // Academic status distribution
  const statusMap: Record<string, number> = {};
  students.forEach((s) => {
    const key = s.academic_status_display_name || s.academic_status || "Khác";
    statusMap[key] = (statusMap[key] ?? 0) + 1;
  });

  // ─── Course section stats ─────────────────────────────────────────
  const totalCredits = sections.reduce((s, c) => s + (c.credits ?? 0), 0);
  const openSections = sections.filter((s) => s.status === "open").length;
  const totalEnrolled = sections.reduce((s, c) => s + (c.enrolled_count ?? 0), 0);
  const totalCapacity = sections.reduce((s, c) => s + (c.max_capacity ?? 0), 0);
  const fillRate = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Báo cáo & Thống kê</h2>

      {/* ── Student overview ── */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Thống kê sinh viên
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Tổng sinh viên" value={students.length} color="blue" />
          <StatCard label="Đang học" value={activeStudents} sub={`${students.length > 0 ? Math.round((activeStudents/students.length)*100) : 0}% lớp`} color="green" />
          <StatCard label="GPA trung bình" value={avgGpa} sub={`Max: ${maxGpa}`} color="purple" />
          <StatCard label="GPA thấp nhất" value={minGpa} color="orange" />
        </div>
      </section>

      {/* ── GPA distribution ── */}
      {gpas.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Phân bố GPA
          </h3>
          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700 space-y-2">
            {gpaBands.map(({ label, count, color }) => {
              const pct = gpas.length > 0 ? Math.round((count / gpas.length) * 100) : 0;
              return (
                <div key={label} className="flex items-center gap-3">
                  <span className="w-36 shrink-0 text-xs text-gray-600 dark:text-gray-400">{label}</span>
                  <div className="flex-1 h-4 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                    <div className={`h-4 rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-12 text-right text-xs text-gray-500">{count} SV</span>
                  <span className="w-10 text-right text-xs font-medium text-gray-600 dark:text-gray-300">{pct}%</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Academic status distribution ── */}
      {Object.keys(statusMap).length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Tình trạng học tập
          </h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(statusMap).map(([status, count]) => (
              <div key={status} className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm dark:border-gray-700 dark:bg-gray-800">
                <span className="text-gray-700 dark:text-gray-300">{status}:</span>
                <span className="ml-1 font-semibold text-gray-900 dark:text-white">{count}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Course section overview ── */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Thống kê lớp học phần
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Tổng LHP" value={sections.length} color="indigo" />
          <StatCard label="Đang mở" value={openSections} color="green" />
          <StatCard label="Tổng tín chỉ" value={totalCredits} color="blue" />
          <StatCard label="Tỉ lệ lấp đầy" value={`${fillRate}%`} sub={`${totalEnrolled}/${totalCapacity} SV`} color="purple" />
        </div>
      </section>

      {/* ── Course fill rate table ── */}
      {sections.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Tỉ lệ đăng ký từng học phần
          </h3>
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {["Học phần", "Mã LHP", "HK", "TC", "Đăng ký/Tối đa", "Tỉ lệ"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-900">
                {sections.map((s) => {
                  const pct = s.max_capacity > 0 ? Math.round((s.enrolled_count / s.max_capacity) * 100) : 0;
                  return (
                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{s.subject_name || s.subject_code || "-"}</td>
                      <td className="px-4 py-3 text-sm font-mono text-gray-500">{s.code || "-"}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{s.semester_code || "-"}</td>
                      <td className="px-4 py-3 text-sm text-center text-gray-500">{s.credits ?? "-"}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{s.enrolled_count}/{s.max_capacity}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 rounded-full bg-gray-200 dark:bg-gray-700">
                            <div
                              className={`h-2 rounded-full ${pct >= 80 ? "bg-green-500" : pct >= 50 ? "bg-blue-500" : "bg-gray-400"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {students.length === 0 && sections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <svg className="mb-4 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm">Chưa có dữ liệu để thống kê</p>
        </div>
      )}
    </div>
  );
};

export default ReportAndStatisticsTab;
