export interface TrainingProgram {
  id: number;
  program_id: string;
  order_number: number;
  faculty_id: number;
  faculty_name?: string;
  major_id: number;
  major_name?: string;
  major_code?: string;
  program_name: string;
  program_name_abbreviation?: string;
  program_head?: number;
  description?: string;
  training_structure: string;
  training_structure_display_name?: string;
  credits_total: number;
  credits_text?: string;
  duration_years: number;
  duration_text?: string;
  level: string;
  level_display_name?: string;
  degree_type: string;
  degree_type_display_name?: string;
  program_type: string;
  program_type_display_name?: string;
  education_system: string;
  education_system_display_name?: string;
  delivery_type: string;
  delivery_type_display_name?: string;
  academic_year_id: number;
  nominal_class_id?: number;
  status: string;
  is_active: boolean;
  created_by?: number;
  created_at: string;
  updated_at: string;
  updated_by?: number;
  updated_by_username?: string;
  specializations?: any[];
  notes?: string;
  student_count?: number;
}

export interface TrainingProgramsParams {
  page?: number;
  per_page?: number;
  major_id?: number;
  faculty_id?: number;
  status?: string;
  academic_year_id?: number;
  program_type?: string;
  level?: string;
  education_system?: string;
  delivery_type?: string;
  degree_type?: string;
  training_structure?: string;
  education_mode?: string;
  keyword?: string;
  course_id?: number | string;
}

export interface TrainingProgramListResponse {
  data: {
    items: TrainingProgram[];
    meta: {
      pagination: {
        page: number;
        per_page: number;
        total: number;
        total_pages: number;
      };
    };
  };
}

export interface TrainingProgramDetailResponse {
  data: {
    training_program: TrainingProgram;
  };
}

export interface CreateTrainingProgramBody {
  program_id: string;
  order_number: number;
  faculty_id: number;
  major_id: number;
  program_name: string;
  program_name_abbreviation?: string;
  program_head?: number;
  description?: string;
  training_structure: string;
  credits_total: number;
  duration_years: number;
  level: string;
  degree_type: string;
  program_type: string;
  education_system: string;
  delivery_type: string;
  academic_year_id: number;
  nominal_class_id?: number;
  status?: string;
}

export interface UpdateTrainingProgramBody {
  program_id?: string;
  order_number?: number;
  faculty_id?: number;
  major_id?: number;
  program_name?: string;
  program_name_abbreviation?: string;
  program_head?: number;
  description?: string;
  training_structure?: string;
  credits_total?: number;
  duration_years?: number;
  level?: string;
  degree_type?: string;
  program_type?: string;
  education_system?: string;
  delivery_type?: string;
  academic_year_id?: number;
  nominal_class_id?: number;
  status?: string;
}

export interface CreateTrainingProgramResponse {
  data: {
    training_program: TrainingProgram;
  };
}

export interface UpdateTrainingProgramResponse {
  data: {
    training_program: TrainingProgram;
  };
}

export interface DeleteTrainingProgramResponse {
  data: {
    message: string;
  };
}
