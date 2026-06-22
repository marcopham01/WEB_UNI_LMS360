import { useState, useEffect, useCallback } from "react";
import {
  TrainingProgramsApi,
  TrainingProgramsParams,
} from "@/apis/modules/training_programs";

interface UseTrainingProgramsProps {
  page?: number;
  per_page?: number;
}

export default function useTrainingPrograms({
  page = 1,
  per_page = 20,
}: UseTrainingProgramsProps = {}) {
  const [trainingPrograms, setTrainingPrograms] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    total: 0,
    total_pages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrainingPrograms = useCallback(
    async (params?: Partial<TrainingProgramsParams>) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await TrainingProgramsApi.getTrainingPrograms({
          page: params?.page || page,
          per_page: params?.per_page || per_page,
        });

        setTrainingPrograms(response.data.items || []);
        const meta = response.data.meta?.pagination;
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
        console.error("Error fetching training programs:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [page, per_page],
  );

  useEffect(() => {
    fetchTrainingPrograms();
  }, [fetchTrainingPrograms]);

  return {
    trainingPrograms,
    pagination,
    isLoading,
    error,
    fetchTrainingPrograms,
    refetch: () => fetchTrainingPrograms(),
  };
}
