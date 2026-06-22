import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppSelector } from "@/stores/redux/hooks";
import {
  setSearchTerm as setProgramSearch,
  setStatus as setProgramStatus,
  setMajorId as setProgramMajor,
  setFacultyId as setProgramFaculty,
  setProgramType as setProgramType,
  setLevel as setProgramLevel,
  setEducationSystem as setProgramEducationSystem,
  setDeliveryType as setProgramDeliveryType,
  setDegreeType as setProgramDegreeType,
  setAcademicYearId as setProgramAcademicYear,
  setTrainingStructure as setProgramTrainingStructure,
  setEducationMode as setProgramEducationMode,
  hydrateFromParams as hydrateProgramFilters,
} from "@/stores/redux/modules/training_programs";
import { usePageFilter } from "@/hooks/usePageFilter";
import { TrainingProgramsApi } from "@/apis/modules/training_programs";
import { MajorsApi } from "@/apis/modules/majors";
import { TrainingProgram } from "../programs-datatable/programTypes";

export const useProgramsFilters = () => {
  const { t } = useTranslation();
  const courseId = useAppSelector((s) => s.common.course.selectedCourseId);

  const { filters, actions } = usePageFilter({
    select: (s) => s.trainingProgramsFilters,
    hydrate: hydrateProgramFilters,
    setters: {
      searchTerm: setProgramSearch,
      status: setProgramStatus,
      majorId: setProgramMajor,
      facultyId: setProgramFaculty,
      programType: setProgramType,
      level: setProgramLevel,
      educationSystem: setProgramEducationSystem,
      deliveryType: setProgramDeliveryType,
      degreeType: setProgramDegreeType,
      academicYearId: setProgramAcademicYear,
      trainingStructure: setProgramTrainingStructure,
      educationMode: setProgramEducationMode,
    },
    paramKeys: {
      searchTerm: "search",
      status: "status",
      majorId: "major_id",
      facultyId: "faculty_id",
      programType: "program_type",
      level: "level",
      educationSystem: "education_system",
      deliveryType: "delivery_type",
      degreeType: "degree_type",
      academicYearId: "academic_year_id",
      trainingStructure: "training_structure",
      educationMode: "education_mode",
    },
    shouldOmit: (key, value) =>
      (key === "majorId" && value === "all") ||
      (key === "facultyId" && value === "all") ||
      (key === "programType" && value === "all") ||
      (key === "level" && (value === "all" || value === "")) ||
      (key === "educationSystem" && value === "all") ||
      (key === "deliveryType" && value === "all") ||
      (key === "degreeType" && value === "all") ||
      (key === "academicYearId" && value === "all") ||
      (key === "trainingStructure" && value === "all") ||
      (key === "educationMode" && value === "all") ||
      (key === "searchTerm" && !value),
  });

  // Local state for filters
  const [searchTerm, setSearchTerm] = useState(filters.searchTerm || "");
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive">(
    filters.status || "active",
  );
  const [majorFilter, setMajorFilter] = useState<string | number>(
    filters.majorId || "all",
  );
  const [facultyFilter, setFacultyFilter] = useState<string | number>(
    filters.facultyId || "all",
  );
  const [programType, setProgramTypeFilter] = useState<string>(
    filters.programType || "all",
  );
  const [level, setLevelFilter] = useState<string>(filters.level || "");
  const [educationSystem, setEducationSystemFilter] = useState<string>(
    filters.educationSystem || "all",
  );
  const [deliveryType, setDeliveryTypeFilter] = useState<string>(
    filters.deliveryType || "all",
  );
  const [degreeType, setDegreeTypeFilter] = useState<string>(
    filters.degreeType || "all",
  );
  const [academicYearId, setAcademicYearIdFilter] = useState<string | number>(
    filters.academicYearId || "all",
  );
  const [trainingStructure, setTrainingStructureFilter] = useState<string>(
    filters.trainingStructure || "all",
  );
  const [educationMode, setEducationModeFilter] = useState<string>(
    filters.educationMode || "all",
  );

  // Sync with Redux filters
  useEffect(() => {
    setSearchTerm(filters.searchTerm);
    setStatusFilter(filters.status);
    setMajorFilter(filters.majorId);
    setFacultyFilter(filters.facultyId);
    setProgramTypeFilter(filters.programType);
    setLevelFilter(filters.level);
    setEducationSystemFilter(filters.educationSystem);
    setDeliveryTypeFilter(filters.deliveryType);
    setDegreeTypeFilter(filters.degreeType);
    setAcademicYearIdFilter(filters.academicYearId);
    setTrainingStructureFilter(filters.trainingStructure);
    setEducationModeFilter(filters.educationMode);
  }, [
    filters.searchTerm,
    filters.status,
    filters.majorId,
    filters.facultyId,
    filters.programType,
    filters.level,
    filters.educationSystem,
    filters.deliveryType,
    filters.degreeType,
    filters.academicYearId,
    filters.trainingStructure,
    filters.educationMode,
  ]);

  // Ensure default status is set in URL on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (!urlParams.has("status")) {
      actions.status?.("active");
    }
  }, []);

  // Fetch data for filter options
  const { data: majorsResponse } = useQuery({
    queryKey: ["majors", courseId],
    queryFn: () =>
      MajorsApi.fetchMajors({
        pageId: 1,
        perPage: -1,
        course_id: courseId?.toString() || "",
      }),
  });

  const { data: facultiesResponse } = useQuery({
    queryKey: ["faculties", courseId],
    queryFn: () =>
      (async () => {
        const mod = await import("@/apis");
        return mod.FacultiesApi.fetchFaculties({
          pageId: 1,
          perPage: -1,
          course_id: courseId?.toString() || "",
        });
      })(),
  });

  const majorsData = majorsResponse?.data?.items || [];
  const facultiesData = facultiesResponse?.data?.items || [];

  // Build filter options
  const majorOptions = useMemo(() => {
    const base = [
      {
        value: "all" as const,
        label: t("programs_page.filters.major"),
        disabled: false,
      },
    ];
    const dynamic = (majorsData || []).map((m: any) => ({
      value: m.id as number,
      label: m.title as string,
      disabled: false,
    }));
    return [...base, ...dynamic];
  }, [majorsData, t]);

  const facultyOptions = useMemo(() => {
    const base = [
      {
        value: "all",
        label: t("programs_page.filters.faculty"),
        disabled: false,
      },
    ];
    const dynamic = (facultiesData || []).map((f: any) => ({
      value: f.id as number,
      label: f.title as string,
      disabled: false,
    }));
    return [...base, ...dynamic];
  }, [facultiesData, t]);

  // Filter handlers
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    actions.searchTerm?.(value);
  };

  const handleStatusChange = (value: "active" | "inactive") => {
    setStatusFilter(value);
    actions.status?.(value);
  };

  const handleMajorChange = (value: string | number) => {
    setMajorFilter(value);
    actions.majorId?.(value);
  };

  const handleFacultyChange = (value: string | number) => {
    setFacultyFilter(value);
    actions.facultyId?.(value);
  };

  const handleProgramTypeChange = (value: string) => {
    setProgramTypeFilter(value);
    actions.programType?.(value);
  };

  const handleLevelChange = (value: string) => {
    setLevelFilter(value);
    actions.level?.(value);
  };

  const handleEducationSystemChange = (value: string) => {
    setEducationSystemFilter(value);
    actions.educationSystem?.(value);
  };

  const handleDeliveryTypeChange = (value: string) => {
    setDeliveryTypeFilter(value);
    actions.deliveryType?.(value);
  };

  const handleDegreeTypeChange = (value: string) => {
    setDegreeTypeFilter(value);
    actions.degreeType?.(value);
  };

  const handleAcademicYearChange = (value: string | number) => {
    setAcademicYearIdFilter(value);
    actions.academicYearId?.(value);
  };

  const handleTrainingStructureChange = (value: string) => {
    setTrainingStructureFilter(value);
    actions.trainingStructure?.(value);
  };

  const handleEducationModeChange = (value: string) => {
    setEducationModeFilter(value);
    actions.educationMode?.(value);
  };

  return {
    // Filter states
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

    // Filter options
    majorOptions,
    facultyOptions,
    majorsData,

    // Filter handlers
    handleSearchChange,
    handleStatusChange,
    handleMajorChange,
    handleFacultyChange,
    handleProgramTypeChange,
    handleLevelChange,
    handleEducationSystemChange,
    handleDeliveryTypeChange,
    handleDegreeTypeChange,
    handleAcademicYearChange,
    handleTrainingStructureChange,
    handleEducationModeChange,
  };
};
