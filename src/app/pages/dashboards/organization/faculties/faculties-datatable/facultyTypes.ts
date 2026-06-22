export interface Faculty {
  id: number;
  school_id: number;
  title: string;
  code: string;
  dean_user_id: number;
  is_active: boolean;
  description: string;
  logo: string;
  email: string;
  phone: string;
  note: string;
  // office_location: string;
  major_related: string;
  subject_related: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  established_date: string;
}

export interface FacultyStatusOption {
  value: string;
  label: string;
  color: "success" | "error" | "info" | "warning" | "neutral";
}

export const facultyStatusOptions: FacultyStatusOption[] = [
  {
    value: "true",
    label: "faculties_page.status.active",
    color: "success",
  },
  {
    value: "false",
    label: "faculties_page.status.inactive",
    color: "error",
  },
];
