/**
 * Shared types for management-user module
 */

// Common user form fields
export interface BaseUserFormData {
  // Account Information
  username: string;
  password: string;
  account_status: "active" | "inactive";

  // Personal Information
  fullname: string;
  date_of_birth: string;
  ministry_id: string;
  identity_card: string;
  gender: "male" | "female" | "other";
  identity_card_issue_date: string;
  identity_card_issue_place: string;
  phone: string;
  email: string;
  ethnicity: string;
  nationality: string;
  religion: string;
  address: string;
  ward: string;
  province: string;
  description: string;

  // System fields
  notes?: string;
  status?: "active" | "inactive";
}

// Student specific form fields
export interface StudentFormData extends BaseUserFormData {
  role: "student";
  code: string; // Changed from student_code to match API

  // Guardian Information
  father_name?: string;
  father_phone?: string;
  father_occupation?: string;
  mother_name?: string;
  mother_phone?: string;
  mother_occupation?: string;
  guardian_name?: string;
  guardian_phone?: string;
  guardian_relationship?: string;
  guardian_address?: string;

  // Academic Information
  admission_method?:
    | "xet_tuyen"
    | "thi_tuyen"
    | "xet_hoc_ba"
    | "xet_tuyen_thang"
    | "other";
  admission_quota?: "dai_tra" | "chat_luong_cao" | "quoc_te" | "other";
  faculty_id: number;
  major_id: number;
  training_program_id?: number;
  nominal_class_id?: number;
  academic_year_id?: number;
  enrollment_date: string;
  expected_graduation_date?: string;
  actual_graduation_date?: string;
  total_credits_earned?: number;
  total_credits_required?: number;
  gpa?: number;
  academic_status?:
    | "active"
    | "suspended"
    | "graduated"
    | "dropped_out"
    | "transferred_out"
    | "transferred_in";
  student_type?:
    | "regular"
    | "international"
    | "exchange"
    | "part_time"
    | "distance";
  enrollment_type?: "first_time" | "transfer" | "readmission";
}

// Lecturer specific form fields
export interface LecturerFormData extends BaseUserFormData {
  role: "teacher";
  employee_code: string;
  working_status: "working" | "not_working";

  // Academic Information
  faculty_id: number;
  major_id: number;
  specialization: string;
  position: string;
  academic_title: string;
  academic_degree: string;
  employment_type: string;
  hire_date: string;
  teaching_experience: number;
  certificates: string;
  subjects_taught: string[];
}

// Service operation results
export interface ServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
