import { useState, useEffect, useCallback } from "react";
import { MajorsApi, GetMajorsApi } from "@/apis/modules/majors";

interface UseMajorsProps {
  page_id?: number;
  per_page?: number;
  status?: "active" | "inactive";
}

export default function useMajors({
  page_id = 1,
  per_page = 10,
  status = "active",
}: UseMajorsProps = {}) {
  const [majors, setMajors] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page_id: 1,
    per_page: 10,
    total: 0,
    total_pages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMajors = useCallback(
    async (params?: Partial<GetMajorsApi["request"]>) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await MajorsApi.getMajors({
          page_id: params?.page_id || page_id,
          per_page: params?.per_page || per_page,
          status: params?.status || status,
        });

        setMajors(response.items || []);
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
        console.error("Error fetching majors:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [page_id, per_page, status],
  );

  useEffect(() => {
    fetchMajors();
  }, [fetchMajors]);

  return {
    majors,
    pagination,
    isLoading,
    error,
    fetchMajors,
    refetch: () => fetchMajors(),
  };
}
