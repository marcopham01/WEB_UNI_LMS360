import { useQuery } from "@tanstack/react-query";

import { subjectsApi, type UniSubject } from "@/apis/modules/uni_subjects";
import { coursesApi } from "@/apis/modules/uni_courses";
import { semestersApi, type Semester } from "@/apis/modules/semesters";
import { academicYearsApi } from "@/apis/modules/academic_years";
import { courseSectionApi, type CourseSection } from "@/apis/modules/course_sections";
import { academicWarningsApi } from "@/apis/modules/academic_warnings";
import { gradeAppealsApi } from "@/apis/modules/grade_appeals";
import { graduationApi } from "@/apis/modules/graduation";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

// Đếm SV/GV/CTĐT qua CRUD factory (cùng envelope meta.pagination.total).
const studentsCrud = createCrudApi("students");
const lecturersCrud = createCrudApi("lecturers");
const trainingProgramsCrud = createCrudApi("training_programs");

/** Bóc total từ envelope chuẩn backend {data:{meta:{pagination:{total}}}}. */
function extractTotal(res: any): number {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  const pg = root.meta?.pagination ?? {};
  const items = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
  return pg.total ?? (Array.isArray(items) ? items.length : 0);
}

/** Bóc mảng items. */
function extractItems<T = any>(res: any): T[] {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  const items = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
  return Array.isArray(items) ? (items as T[]) : [];
}

export interface DistItem {
  label: string;
  value: number;
}

export interface AdminDashboardData {
  counts: {
    students: number;
    lecturers: number;
    subjects: number;
    courses: number;
    courseSections: number;
    trainingPrograms: number;
    academicWarnings: number;
    gradeAppealsPending: number;
    eligibleGraduates: number;
  };
  /** Học phần theo trạng thái (donut). */
  subjectStatusDist: DistItem[];
  /** Lớp HP theo học kỳ (bar). */
  sectionsBySemester: DistItem[];
  /** Niên khóa hiện tại. */
  currentAcademicYear?: string;
  /** Học kỳ hiện tại. */
  currentSemester?: string;
  /** Danh sách phúc khảo chờ xử lý (tối đa vài dòng). */
  pendingAppeals: { label: string; badge?: string }[];
  /** SV đủ điều kiện tốt nghiệp (tối đa vài dòng). */
  eligibleStudents: { label: string; value?: string }[];
  isLoading: boolean;
}

const COUNT_PARAMS = { page: 1, per_page: 1 };

export function useAdminDashboard(): AdminDashboardData {
  // —— Counts (per_page:1, chỉ lấy total) ——
  const students = useQuery({
    queryKey: ["dash", "students-count"],
    queryFn: () => studentsCrud.list({ page_id: 1, per_page: 1 } as any),
  });
  const lecturers = useQuery({
    queryKey: ["dash", "lecturers-count"],
    queryFn: () => lecturersCrud.list(COUNT_PARAMS),
  });
  const trainingPrograms = useQuery({
    queryKey: ["dash", "training-programs-count"],
    queryFn: () => trainingProgramsCrud.list(COUNT_PARAMS),
  });
  const coursesCount = useQuery({
    queryKey: ["dash", "courses-count"],
    queryFn: () => coursesApi.list(COUNT_PARAMS),
  });

  // —— Aggregations (cần items để nhóm phân bố) ——
  const subjects = useQuery({
    queryKey: ["dash", "subjects-all"],
    queryFn: () => subjectsApi.list({ page: 1, per_page: -1 }),
  });
  const sections = useQuery({
    queryKey: ["dash", "sections-all"],
    queryFn: () => courseSectionApi.list({ page: 1, per_page: -1 }),
  });
  const semesters = useQuery({
    queryKey: ["dash", "semesters-all"],
    queryFn: () => semestersApi.list({ page: 1, per_page: -1 }),
  });
  const academicYears = useQuery({
    queryKey: ["dash", "academic-years-all"],
    queryFn: () => academicYearsApi.list({ page: 1, per_page: -1 }),
  });

  // —— Lists / alerts ——
  const warnings = useQuery({
    queryKey: ["dash", "academic-warnings"],
    queryFn: () => academicWarningsApi.list(),
  });
  const appeals = useQuery({
    queryKey: ["dash", "grade-appeals-pending"],
    queryFn: () => gradeAppealsApi.list({ status: "pending" }),
  });
  const graduates = useQuery({
    queryKey: ["dash", "eligible-graduates"],
    queryFn: () => graduationApi.listEligible(),
  });

  const subjectItems = extractItems<UniSubject>(subjects.data);
  const sectionItems = extractItems<CourseSection>(sections.data);
  const semesterItems = extractItems<Semester>(semesters.data);
  const yearItems = extractItems<{ name: string; status: string }>(academicYears.data);

  // Học phần theo trạng thái
  const statusCounter: Record<string, number> = {};
  subjectItems.forEach((s) => {
    const k = s.status ?? "unknown";
    statusCounter[k] = (statusCounter[k] ?? 0) + 1;
  });
  const subjectStatusDist: DistItem[] = Object.entries(statusCounter).map(
    ([label, value]) => ({ label, value }),
  );

  // Lớp HP theo học kỳ
  const semNameById = new Map<number, string>();
  semesterItems.forEach((s) => semNameById.set(s.id, s.name || s.code));
  const sectionCounter = new Map<number, number>();
  sectionItems.forEach((sec) => {
    sectionCounter.set(sec.semester_id, (sectionCounter.get(sec.semester_id) ?? 0) + 1);
  });
  const sectionsBySemester: DistItem[] = semesterItems
    .map((s) => ({ label: s.name || s.code, value: sectionCounter.get(s.id) ?? 0 }))
    .filter((d) => d.value > 0)
    .slice(0, 8);

  const currentSemesterObj = semesterItems.find((s) => s.is_current);
  const currentYearObj =
    yearItems.find((y) => (y as any).is_current) ?? yearItems.find((y) => y.status === "active");

  const appealItems = extractItems<any>(appeals.data);
  const graduateItems = extractItems<any>(graduates.data);
  const warningItems = extractItems<any>(warnings.data);

  return {
    counts: {
      students: extractTotal(students.data),
      lecturers: extractTotal(lecturers.data),
      subjects: extractTotal(subjects.data) || subjectItems.length,
      courses: extractTotal(coursesCount.data),
      courseSections: extractTotal(sections.data) || sectionItems.length,
      trainingPrograms: extractTotal(trainingPrograms.data),
      academicWarnings: extractTotal(warnings.data) || warningItems.length,
      gradeAppealsPending: appealItems.length,
      eligibleGraduates: graduateItems.length,
    },
    subjectStatusDist,
    sectionsBySemester,
    currentAcademicYear: (currentYearObj as any)?.name,
    currentSemester: currentSemesterObj?.name,
    pendingAppeals: appealItems.slice(0, 5).map((a) => ({
      label: `${a.student_name ?? "SV"} — ${a.subject_name ?? a.reason ?? ""}`.trim(),
      badge: "Chờ xử lý",
    })),
    eligibleStudents: graduateItems.slice(0, 5).map((g) => ({
      label: `${g.student_code ?? ""} ${g.student_name ?? ""}`.trim(),
      value: g.cumulative_gpa != null ? `GPA ${g.cumulative_gpa}` : undefined,
    })),
    isLoading:
      students.isLoading ||
      lecturers.isLoading ||
      subjects.isLoading ||
      coursesCount.isLoading ||
      sections.isLoading,
  };
}
