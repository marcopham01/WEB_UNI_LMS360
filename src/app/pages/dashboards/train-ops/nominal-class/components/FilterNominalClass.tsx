import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { FilterBar } from "@/components/shared/FilterBar";
import useMajors from "@/app/pages/management-user/services/useMajors";
import useFaculties from "@/app/pages/management-user/services/useFaculties";
import useAcademicYears from "@/app/pages/management-user/services/useAcademicYears";
import useTrainingPrograms from "@/app/pages/management-user/services/useTrainingPrograms";

export type FilterNominalClassType = {
  status: string;
  major_id: string;
  faculty_id: string;
  program_id: string;
  academic_year_id: string;
  keyword: string;
};

type FilterNominalClassProps = {
  filters: FilterNominalClassType;
  onFilterChange: (field: keyof FilterNominalClassType, value: string) => void;
};

const FilterNominalClass = ({
  filters,
  onFilterChange,
}: FilterNominalClassProps) => {
  const { t } = useTranslation();

  const { majors } = useMajors({ per_page: -1 });
  const { faculties } = useFaculties({ per_page: -1 });
  const { trainingPrograms } = useTrainingPrograms({ per_page: -1 });
  const { academicYears } = useAcademicYears();

  return (
    <FilterBar
      filters={
        <>
          <UniSelect
            className="w-40 shrink-0"
            options={[
              { label: t("train_ops.nominal_class.filters.all_status"), value: "" },
              { label: t("common.active"), value: "active" },
              { label: t("common.inactive"), value: "inactive" },
            ]}
            value={filters.status}
            onChange={(v) => onFilterChange("status", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("train_ops.nominal_class.filters.faculty_id")}
            options={[
              { label: t("train_ops.nominal_class.filters.all_faculty"), value: "" },
              ...(faculties?.map((f: any) => ({ label: f.title, value: f.id })) ?? []),
            ]}
            value={filters.faculty_id}
            onChange={(v) => onFilterChange("faculty_id", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("train_ops.nominal_class.filters.major_id")}
            options={[
              { label: t("train_ops.nominal_class.filters.all_major"), value: "" },
              ...(majors?.map((m: any) => ({ label: m.title, value: m.id })) ?? []),
            ]}
            value={filters.major_id}
            onChange={(v) => onFilterChange("major_id", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("train_ops.nominal_class.filters.program_id")}
            options={[
              { label: t("train_ops.nominal_class.filters.all_program"), value: "" },
              ...(trainingPrograms?.map((p: any) => ({ label: p.program_name, value: p.id })) ?? []),
            ]}
            value={filters.program_id}
            onChange={(v) => onFilterChange("program_id", v as string)}
          />
          <UniSelect
            className="w-40 shrink-0"
            placeholder={t("train_ops.nominal_class.filters.academic_year_id")}
            options={[
              { label: t("train_ops.nominal_class.filters.all_academic_year"), value: "" },
              ...(academicYears?.map((y: any) => ({ label: y.name, value: y.id })) ?? []),
            ]}
            value={filters.academic_year_id}
            onChange={(v) => onFilterChange("academic_year_id", v as string)}
          />
        </>
      }
      searchValue={filters.keyword}
      onSearchChange={(v) => onFilterChange("keyword", v)}
      searchPlaceholder={t("train_ops.nominal_class.filters.keyword")}
    />
  );
};

export default FilterNominalClass;
