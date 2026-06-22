import { useState, useEffect, useCallback } from "react";
import { FacultiesApi, GetFacultiesApi } from "@/apis/modules/faculties";

interface UseFacultiesProps {
  page_id?: number;
  per_page?: number;
  title?: string;
  code?: string;
  course_id?: number;
}

export default function useFaculties({
  page_id = 1,
  per_page = 10,
  title = "",
  code = "",
  course_id,
}: UseFacultiesProps = {}) {
  const [faculties, setFaculties] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page_id: 1,
    per_page: 10,
    total: 0,
    total_pages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFaculties = useCallback(
    async (params?: Partial<GetFacultiesApi["request"]>) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await FacultiesApi.getFaculties({
          page_id: params?.page_id || page_id,
          per_page: params?.per_page || per_page,
          title: params?.title || title,
          code: params?.code || code,
          course_id: params?.course_id || course_id,
        });

        setFaculties(response.items || []);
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
        console.error("Error fetching faculties:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [page_id, per_page, title, code, course_id],
  );

  useEffect(() => {
    fetchFaculties();
  }, [fetchFaculties]);

  return {
    faculties,
    pagination,
    isLoading,
    error,
    fetchFaculties,
    refetch: () => fetchFaculties(),
  };
}
