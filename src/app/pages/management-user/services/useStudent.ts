import { useState, useEffect, useCallback } from "react";
import { StudentApi } from "@/apis/modules/students";
import { Student, GetStudentsApi } from "@/apis/modules/students";

interface UseStudentProps {
  page_id?: number;
  per_page?: number;
  name?: string;
  email?: string;
  code?: string;
  faculty_id?: number;
  major_id?: number;
  training_program?: string;
  academic_year?: string;
  nominal_class?: string;
  status?: string;
}

export default function useStudent({
  page_id = 1,
  per_page = 20,
  name = "",
  email = "",
  code = "",
  faculty_id,
  major_id,
  training_program = "",
  academic_year = "",
  nominal_class = "",
  status = "",
}: UseStudentProps = {}) {
  const [students, setStudents] = useState<Student[]>([]);
  const [pagination, setPagination] = useState({
    page_id: 1,
    per_page: 20,
    total: 0,
    total_pages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(
    async (params?: Partial<GetStudentsApi["request"]>) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await StudentApi.getStudents({
          page_id: params?.page_id || page_id,
          per_page: params?.per_page || per_page,
          name: params?.name || name,
          email: params?.email || email,
          code: params?.code || code,
          faculty_id: params?.faculty_id || faculty_id,
          major_id: params?.major_id || major_id,
          training_program: params?.training_program || training_program,
          academic_year: params?.academic_year || academic_year,
          nominal_class: params?.nominal_class || nominal_class,
          status: params?.status || status,
        });

        setStudents(response.items || []);
        const meta = response.meta?.pagination;
        if (meta) {
          setPagination({
            page_id: meta.page,
            per_page: meta.per_page,
            total: meta.total,
            total_pages: meta.total_pages,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching students:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [
      page_id,
      per_page,
      name,
      email,
      code,
      faculty_id,
      major_id,
      training_program,
      academic_year,
      nominal_class,
      status,
    ],
  );

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return {
    students,
    pagination,
    isLoading,
    error,
    fetchStudents,
    refetch: () => fetchStudents(),
  };
}
