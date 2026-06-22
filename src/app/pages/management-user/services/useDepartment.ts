import { useQuery } from "@tanstack/react-query";
import { DepartmentsApi } from "@/apis/modules/departments";

const useDepartment = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["departments"],
    queryFn: () => DepartmentsApi.getDepartments({ page_id: 1, per_page: -1 }),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  return {
    departments: data?.items || [],
    isLoading,
    error,
  };
};

export default useDepartment;
