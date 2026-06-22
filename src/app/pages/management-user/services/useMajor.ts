import { useQuery } from "@tanstack/react-query";
import { MajorsApi } from "@/apis/modules/majors";

const useMajor = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["majors"],
    queryFn: () => MajorsApi.getMajors({}),
    refetchOnMount: true, // Gọi lại API khi component mount
    refetchOnWindowFocus: true, // Gọi lại API khi focus vào window
  });
  return {
    data,
    isLoading,
    error,
    majors: data?.items || [],
  };
};

export default useMajor;
