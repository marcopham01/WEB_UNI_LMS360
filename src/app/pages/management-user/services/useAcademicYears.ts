import { useQuery } from "@tanstack/react-query";
import { academicYearsApi } from "@/apis/modules/academic_years";

/**
 * Fetch niên khóa (academic_years) — K2021, K2022, K2023...
 * (4-year student cohort, NOT edu_course/năm học)
 */
export default function useAcademicYears() {
  const { data, isLoading } = useQuery({
    queryKey: ["academic_years_list"],
    queryFn: () => academicYearsApi.list({ per_page: 100, status: "active" }),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const items: any[] = (data as any)?.data?.items ?? [];

  const academicYearOptions = items.map((y) => ({
    value: y.id,
    label: y.name || y.code,
  }));

  return {
    academicYears: items,
    academicYearOptions,
    isLoading,
  };
}
