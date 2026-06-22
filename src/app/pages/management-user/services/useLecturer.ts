import { useState, useEffect, useCallback } from "react";
import {
  LecturersApi,
  Lecturer,
  GetLecturersApi,
} from "@/apis/modules/lecturers";

interface UseLecturerProps {
  page_id?: number;
  per_page?: number;
  name?: string;
  email?: string;
  department_id?: number;
  faculty_id?: number;
  status?: string;
}

export default function useLecturer({
  page_id = 1,
  per_page = 20,
  name = "",
  email = "",
  department_id,
  faculty_id,
  status = "",
}: UseLecturerProps = {}) {
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [pagination, setPagination] = useState({
    page_id: 1,
    per_page: 20,
    total: 0,
    total_pages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLecturers = useCallback(
    async (params?: Partial<GetLecturersApi["request"]>) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await LecturersApi.getLecturers({
          page_id: params?.page_id || page_id,
          per_page: params?.per_page || per_page,
          name: params?.name || name,
          email: params?.email || email,
          department_id: params?.department_id || department_id,
          faculty_id: params?.faculty_id || faculty_id,
          status: params?.status,
        });

        setLecturers(response.items || []);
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
        console.error("Error fetching lecturers:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [page_id, per_page, name, email, department_id, faculty_id, status],
  );

  useEffect(() => {
    fetchLecturers();
  }, [fetchLecturers]);

  return {
    lecturers,
    pagination,
    isLoading,
    error,
    fetchLecturers,
    refetch: () => fetchLecturers(),
  };
}
