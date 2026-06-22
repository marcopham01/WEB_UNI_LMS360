import { useState, useEffect, useCallback } from "react";
import {
  NominalClassApi,
  GetNominalClassesApi,
} from "@/apis/modules/nominal_class";

interface UseNominalClassesProps {
  page?: number;
  per_page?: number;
  status?: "active" | "inactive";
  academic_year_id?: number;
}

export default function useNominalClasses({
  page = 1,
  per_page = 10,
  status = "active",
  academic_year_id,
}: UseNominalClassesProps = {}) {
  const [nominalClasses, setNominalClasses] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    total_pages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNominalClasses = useCallback(
    async (params?: Partial<GetNominalClassesApi["request"]>) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await NominalClassApi.getNominalClasses({
          page: params?.page || page,
          per_page: params?.per_page || per_page,
          status: params?.status || status,
        });

        setNominalClasses(response.items || []);
        const meta = response.meta?.pagination;
        if (meta) {
          setPagination({
            page: meta.page,
            per_page: meta.per_page,
            total: meta.total,
            total_pages: meta.total_pages,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching nominal classes:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [page, per_page, status, academic_year_id],
  );

  useEffect(() => {
    fetchNominalClasses();
  }, [fetchNominalClasses]);

  return {
    nominalClasses,
    pagination,
    isLoading,
    error,
    fetchNominalClasses,
    refetch: () => fetchNominalClasses(),
  };
}
