export type NominalClassType = {
  id: number;
  code: string; // Mã lớp danh nghĩa
  title: string; // Tên lớp danh nghĩa
  academic_year: string; // Niên khóa (2020-2024)
  course_code: string; // Mã khóa (K20, K40, etc.)
  training_years: number; // Hệ số năm đào tạo
  program_name: string; // Thuộc CTĐT
  program_type: "regular" | "advanced" | "high_quality"; // Loại hình chương trình
  training_structure: "credit" | "course"; // Cấu trúc đào tạo (Tín chỉ/Niên chế)
  training_level: "university" | "college" | "graduate"; // Trình độ đào tạo
  training_system: "formal" | "informal"; // Hệ đào tạo
  degree: string; // Văn bằng
  training_method: "fulltime" | "parttime" | "blended"; // Hình thức đào tạo
  major_name: string; // Thuộc ngành
  major_code: string;
  faculty_name: string; // Thuộc khoa
  faculty_id: string;
  homeroom_lecturer: string; // Giảng viên chủ nhiệm
  homeroom_lecturer_id?: number;
  enrollment: number; // Sĩ số
  status: "active" | "inactive"; // Trạng thái
  is_active: boolean;
  created_at: string; // Ngày tạo
  updated_at: string; // Ngày cập nhật
  updated_by: string; // Người cập nhật
  description?: string;
};

export type AddNominalClassModalMode = "add" | "edit";

export type AddNominalClassModalRef = {
  show: (
    mode?: AddNominalClassModalMode,
    data?: Partial<{
      id: number;
      code: string;
      title: string;
      major_id: string;
      training_program_id: string;
      academic_year_id: string;
      description: string;
      status: "active" | "inactive";
    }>,
  ) => void;
  hide: () => void;
};

// Options types for dropdowns
export type SelectOption = {
  value: string | number;
  label: string;
  disabled?: boolean;
};

export type FacultyOption = SelectOption & {
  id: string;
  name: string;
};

export type MajorOption = SelectOption & {
  id: string;
  name: string;
  faculty_id: string;
};

export type ProgramOption = SelectOption & {
  id: string;
  name: string;
  major_id: string;
  training_years: number;
  program_type: string;
  training_structure: string;
  training_level: string;
  training_system: string;
  training_method: string;
  degree: string;
  total_credits: number;
};

export type LecturerOption = SelectOption & {
  id: string;
  name: string;
  faculty_id: string;
};

export type AcademicYearOption = SelectOption & {
  id: string;
  year: string;
  from_year: number;
  to_year: number;
};
