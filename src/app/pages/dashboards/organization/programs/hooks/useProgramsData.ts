import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { normalizeString } from "@/utils/stringUtils";
import { useAppSelector } from "@/stores/redux/hooks";
import { TrainingProgramsApi } from "@/apis/modules/training_programs";
import { TrainingProgram } from "../programs-datatable/programTypes";

interface UseProgramsDataProps {
  searchTerm: string;
  statusFilter: "active" | "inactive";
  majorFilter: string | number;
  facultyFilter: string | number;
  programType: string;
  level: string;
  educationSystem: string;
  deliveryType: string;
  degreeType: string;
  academicYearId: string | number;
  trainingStructure: string;
  educationMode: string;
  majorsData: any[];
}

export const useProgramsData = ({
  searchTerm,
  statusFilter,
  majorFilter,
  facultyFilter,
  programType,
  level,
  educationSystem,
  deliveryType,
  degreeType,
  academicYearId,
  trainingStructure,
  educationMode,
  majorsData,
}: UseProgramsDataProps) => {
  const { t } = useTranslation();
  const courseId = useAppSelector((s) => s.common.course.selectedCourseId);

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<TrainingProgram | null>(null);

  // Fetch programs
  const {
    data: programsResponse,
    isLoading: isLoadingPrograms,
    error: programsError,
    refetch: refetchPrograms,
  } = useQuery({
    queryKey: ["training_programs", courseId],
    queryFn: () =>
      TrainingProgramsApi.fetchTrainingPrograms({
        page: 1,
        per_page: -1,
        keyword: searchTerm,
        status: statusFilter,
        major_id: majorFilter !== "all" ? Number(majorFilter) : undefined,
        faculty_id: facultyFilter !== "all" ? Number(facultyFilter) : undefined,
        program_type: programType !== "all" ? programType : undefined,
        level: level !== "all" ? level : undefined,
        education_system: educationSystem !== "all" ? educationSystem : undefined,
        delivery_type: deliveryType !== "all" ? deliveryType : undefined,
        degree_type: degreeType !== "all" ? degreeType : undefined,
        academic_year_id: academicYearId !== "all" ? Number(academicYearId) : undefined,
        training_structure:
          trainingStructure !== "all" ? trainingStructure : undefined,
        education_mode: educationMode !== "all" ? educationMode : undefined,
        course_id: courseId ?? undefined,
      }),
  });

  const programsData = useMemo(() => {
    return programsResponse?.data?.items || [];
  }, [programsResponse?.data?.items]);

  // Filter programs based on all filters
  const filteredPrograms = useMemo(() => {
    if (!programsData) return [];

    const filtered = programsData.filter((item: TrainingProgram) => {
      // Search filter
      const norm = normalizeString(searchTerm);
      const matchesSearch =
        !searchTerm ||
        normalizeString(item.program_name ?? "").includes(norm) ||
        normalizeString(item.program_id ?? "").includes(norm);

      // Status filter
      const matchesStatus = statusFilter === "active" ? item.is_active : !item.is_active;

      // Major filter
      const matchesMajor = majorFilter === "all" || item.major_id === Number(majorFilter);

      // Faculty filter (find faculty through major)
      const matchesFaculty =
        facultyFilter === "all" ||
        (() => {
          const major = majorsData.find((m: any) => m.id === item.major_id);
          return major?.faculty_id === Number(facultyFilter);
        })();

      // Program type filter
      const matchesProgramType = programType === "all" || item.program_type === programType;

      // Level filter
      const matchesLevel = !level || level === "" || level === "all" || item.level === level;

      // Education system filter
      const matchesEducationSystem =
        educationSystem === "all" || item.education_system === educationSystem;

      // Delivery type filter
      const matchesDeliveryType = deliveryType === "all" || item.delivery_type === deliveryType;

      // Degree type filter
      const matchesDegreeType = degreeType === "all" || item.degree_type === degreeType;

      // Academic year filter
      const matchesAcademicYear =
        academicYearId === "all" || item.academic_year_id === Number(academicYearId);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesMajor &&
        matchesFaculty &&
        matchesProgramType &&
        matchesLevel &&
        matchesEducationSystem &&
        matchesDeliveryType &&
        matchesDegreeType &&
        matchesAcademicYear
      );
    });

    return filtered;
  }, [
    programsData,
    searchTerm,
    statusFilter,
    majorFilter,
    facultyFilter,
    programType,
    level,
    educationSystem,
    deliveryType,
    degreeType,
    academicYearId,
    majorsData,
  ]);

  // Action handlers
  const handleDeleteProgram = async (program: TrainingProgram): Promise<boolean> => {
    try {
      await TrainingProgramsApi.deleteTrainingProgram(program.id);
      await refetchPrograms();
      toast.success(t("programs_page.toast.delete_success"));
      return true;
    } catch (error: any) {
      toast.error(error?.message || t("programs_page.toast.delete_error"));
      return false;
    }
  };

  const handleDeletePrograms = async (programs: TrainingProgram[]): Promise<boolean> => {
    try {
      await Promise.all(
        programs.map((program) => TrainingProgramsApi.deleteTrainingProgram(program.id)),
      );
      await refetchPrograms();
      toast.success(t("programs_page.toast.bulk_delete_success"));
      return true;
    } catch (error: any) {
      toast.error(error?.message || t("programs_page.toast.bulk_delete_error"));
      return false;
    }
  };

  const handleEditProgram = (program: TrainingProgram) => {
    setSelectedProgram(program);
    setEditModalOpen(true);
  };

  const handleAddProgramCreated = () => {
    refetchPrograms();
    setAddModalOpen(false);
  };

  const handleEditProgramUpdated = () => {
    refetchPrograms();
    setEditModalOpen(false);
    setSelectedProgram(null);
  };

  return {
    // Data
    programsData,
    filteredPrograms,
    isLoadingPrograms,
    programsError,
    refetchPrograms,

    // Modal states
    addModalOpen,
    setAddModalOpen,
    editModalOpen,
    setEditModalOpen,
    selectedProgram,
    setSelectedProgram,

    // Action handlers
    handleDeleteProgram,
    handleDeletePrograms,
    handleEditProgram,
    handleAddProgramCreated,
    handleEditProgramUpdated,
  };
};
