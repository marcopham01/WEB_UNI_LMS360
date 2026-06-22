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

interface TrainingProgressTabProps {
  nominalClassId: number;
  nominalClass: any;
}

const TrainingProgressTab: React.FC<TrainingProgressTabProps> = ({ nominalClassId, nominalClass }) => {
  const { data: sectionsData, isLoading: sectionsLoading } = useQuery({
    queryKey: ["nominal-class-progress-sections", nominalClassId],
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

  const { data: studentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ["nominal-class-progress-students", nominalClassId],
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

  const isLoading = sectionsLoading || studentsLoading;
  const allSections: CourseSectionItem[] = (sectionsData as any)?.data?.items ?? [];
  const sections = allSections.filter(
    (s) => !s.target_nominal_class_id || s.target_nominal_class_id === nominalClassId,
  );
  const students: any[] = (studentsData as any)?.data?.items ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  // Stats
  const totalCredits = sections.reduce((sum, s) => sum + (s.credits ?? 0), 0);
  const openSections = sections.filter((s) => s.status === "open").length;
  const totalEnrolled = sections.reduce((sum, s) => sum + (s.enrolled_count ?? 0), 0);
  const totalCapacity = sections.reduce((sum, s) => sum + (s.max_capacity ?? 0), 0);
  const avgFill = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;
  const durationYears: number = nominalClass?.duration_years ?? 0;
  const expectedCredits = durationYears > 0 ? durationYears * 30 : null; // ~30 credits/year estimate

  const stats = [
    { label: "Tổng tín chỉ đã mở", value: totalCredits, color: "blue" },
    { label: "Số môn học phần", value: sections.length, color: "indigo" },
    { label: "Đang mở đăng ký", value: openSections, color: "green" },
    { label: "Tổng sinh viên", value: students.length, color: "purple" },
  ];

  // Progress by semester
  const byRaw = sections.reduce<Record<string, CourseSectionItem[]>>((acc, s) => {
    const key = s.semester_code || "Chưa xếp";
    if (!acc[key]) acc[key] = [];
    acc[key].push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Tiến độ đào tạo</h2>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map(({ label, value, color }) => (
          <div key={label} className={`rounded-xl border border-${color}-100 bg-${color}-50 p-4 dark:border-${color}-800 dark:bg-${color}-900/20`}>
            <p className={`text-2xl font-bold text-${color}-700 dark:text-${color}-300`}>{value}</p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Progress bar: credits */}
      {expectedCredits && (
        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Tín chỉ đã mở / Dự kiến</span>
            <span className="text-gray-500">{totalCredits} / {expectedCredits} TC</span>
          </div>
          <div className="h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className="h-3 rounded-full bg-blue-500 transition-all"
              style={{ width: `${Math.min(100, Math.round((totalCredits / expectedCredits) * 100))}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">
            {Math.min(100, Math.round((totalCredits / expectedCredits) * 100))}% kế hoạch
          </p>
        </div>
      )}

      {/* Fill rate */}
      {totalCapacity > 0 && (
        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Tỉ lệ lấp đầy trung bình</span>
            <span className="text-gray-500">{totalEnrolled} / {totalCapacity} SV</span>
          </div>
          <div className="h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className={`h-3 rounded-full transition-all ${avgFill >= 80 ? "bg-green-500" : avgFill >= 50 ? "bg-yellow-500" : "bg-red-400"}`}
              style={{ width: `${avgFill}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">{avgFill}% lấp đầy</p>
        </div>
      )}

      {/* Per-semester breakdown */}
      {Object.keys(byRaw).length > 0 && (
        <div className="space-y-3">
          <h3 className="font-medium text-gray-700 dark:text-gray-300">Theo học kỳ</h3>
          {Object.entries(byRaw).sort(([a], [b]) => a.localeCompare(b)).map(([sem, secs]) => {
            const semCredits = secs.reduce((s, c) => s + (c.credits ?? 0), 0);
            const semEnrolled = secs.reduce((s, c) => s + (c.enrolled_count ?? 0), 0);
            const semCap = secs.reduce((s, c) => s + (c.max_capacity ?? 0), 0);
            const semPct = semCap > 0 ? Math.round((semEnrolled / semCap) * 100) : 0;
            return (
              <div key={sem} className="flex items-center gap-4 rounded-lg border border-gray-100 px-4 py-3 dark:border-gray-700">
                <div className="w-32 shrink-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{sem}</p>
                  <p className="text-xs text-gray-400">{secs.length} môn · {semCredits} TC</p>
                </div>
                <div className="flex-1">
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                    <div className="h-2 rounded-full bg-blue-500" style={{ width: `${semPct}%` }} />
                  </div>
                </div>
                <span className="w-16 text-right text-sm text-gray-500">{semEnrolled}/{semCap}</span>
                <span className="w-10 text-right text-xs font-medium text-blue-600 dark:text-blue-400">{semPct}%</span>
              </div>
            );
          })}
        </div>
      )}

      {sections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <svg className="mb-4 h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-sm">Chưa có dữ liệu tiến độ đào tạo</p>
        </div>
      )}
    </div>
  );
};

export default TrainingProgressTab;
