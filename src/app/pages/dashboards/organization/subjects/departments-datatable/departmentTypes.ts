export interface Department {
  id: number;
  title: string;
  code: string;
  is_active: boolean;
  faculty_id?: number;
  head_user_id?: number;
  description?: string;
  note?: string;
  course_id?: number;
  created_at: string;
  updated_at: string;
}

export interface DepartmentStatusOption {
  value: string;
  label: string;
  disabled?: boolean;
}
