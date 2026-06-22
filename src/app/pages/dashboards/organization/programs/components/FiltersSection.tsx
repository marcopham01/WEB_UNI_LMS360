import { useTranslation } from "react-i18next";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { FilterBar } from "@/components/shared/FilterBar";
import {
  buildStatusOptions,
  buildProgramTypeOptions,
  buildLevelOptions,
  buildEducationSystemOptions,
  buildDeliveryTypeOptions,
  buildDegreeTypeOptions,
  buildTrainingStructureOptions,
  buildEducationModeOptions,
} from "../constants/filterOptions";

interface FiltersSectionProps {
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
  majorOptions: Array<{ value: string | number; label: string; disabled: boolean }>;
  facultyOptions: Array<{ value: string | number; label: string; disabled: boolean }>;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "active" | "inactive") => void;
  onMajorChange: (value: string | number) => void;
  onFacultyChange: (value: string | number) => void;
  onProgramTypeChange: (value: string) => void;
  onLevelChange: (value: string) => void;
  onEducationSystemChange: (value: string) => void;
  onDeliveryTypeChange: (value: string) => void;
  onDegreeTypeChange: (value: string) => void;
  onAcademicYearChange: (value: string | number) => void;
  onTrainingStructureChange: (value: string) => void;
  onEducationModeChange: (value: string) => void;
}

export default function FiltersSection({
  searchTerm,
  statusFilter,
  majorFilter,
  facultyFilter,
  programType,
  level,
  educationSystem,
  deliveryType,
  degreeType,
  trainingStructure,
  educationMode,
  majorOptions,
  facultyOptions,
  onSearchChange,
  onStatusChange,
  onMajorChange,
  onFacultyChange,
  onProgramTypeChange,
  onLevelChange,
  onEducationSystemChange,
  onDeliveryTypeChange,
  onDegreeTypeChange,
  onTrainingStructureChange,
  onEducationModeChange,
}: FiltersSectionProps) {
  const { t } = useTranslation();

  return (
    <FilterBar
      filters={
        <>
          <UniSelect
            className="w-40 shrink-0"
            placeholder={t("programs_page.status_placeholder")}
            options={buildStatusOptions(t)}
            value={statusFilter}
            onChange={(v) => onStatusChange(v as "active" | "inactive")}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("programs_page.filters.faculty")}
            options={facultyOptions}
            value={facultyFilter}
            onChange={onFacultyChange}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("programs_page.filters.major")}
            options={majorOptions}
            value={majorFilter}
            onChange={onMajorChange}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("programs_page.filters.program_type")}
            options={buildProgramTypeOptions(t)}
            value={programType}
            onChange={(v) => onProgramTypeChange(v as string)}
          />
          <UniSelect
            className="w-40 shrink-0"
            placeholder={t("programs_page.filters.level")}
            options={buildLevelOptions(t)}
            value={level}
            onChange={(v) => onLevelChange(v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("programs_page.filters.education_system")}
            options={buildEducationSystemOptions(t)}
            value={educationSystem}
            onChange={(v) => onEducationSystemChange(v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("programs_page.filters.delivery_type")}
            options={buildDeliveryTypeOptions(t)}
            value={deliveryType}
            onChange={(v) => onDeliveryTypeChange(v as string)}
          />
          <UniSelect
            className="w-40 shrink-0"
            placeholder={t("programs_page.filters.degree_type")}
            options={buildDegreeTypeOptions(t)}
            value={degreeType}
            onChange={(v) => onDegreeTypeChange(v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("programs_page.filters.training_structure")}
            options={buildTrainingStructureOptions(t)}
            value={trainingStructure}
            onChange={(v) => onTrainingStructureChange(v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("programs_page.filters.education_mode")}
            options={buildEducationModeOptions(t)}
            value={educationMode}
            onChange={(v) => onEducationModeChange(v as string)}
          />
        </>
      }
      searchValue={searchTerm}
      onSearchChange={onSearchChange}
      searchPlaceholder={t("programs_page.search_placeholder")}
    />
  );
}
