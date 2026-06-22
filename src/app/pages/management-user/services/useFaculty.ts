import { useQuery } from "@tanstack/react-query";
import { FacultiesApi } from "@/apis/modules/faculties";

const useFaculty = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["faculties"],
    queryFn: () => FacultiesApi.getFaculties({ page_id: 1, per_page: -1 }),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  return {
    faculties: data?.items || [],
    isLoading,
    error,
  };
};

export default useFaculty;
