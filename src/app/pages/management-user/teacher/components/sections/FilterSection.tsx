import { UniSelect } from "@/components/shared/select/UniSelect";
import { FilterBar } from "@/components/shared/FilterBar";
import React from "react";
import { useTranslation } from "react-i18next";

import { FilterProps } from "../LecturerOverview";

interface FilterSectionProps {
  filters: FilterProps;
  onFilterChange: (field: any, value: string) => void;
}

const FilterSection = ({ filters, onFilterChange }: FilterSectionProps) => {
  const { t } = useTranslation();

  return (
    <FilterBar
      filters={
        <>
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.teacher.filters.all_faculty")}
            options={[]}
            value={filters.faculty_id}
            onChange={(v) => onFilterChange("faculty_id", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.teacher.filters.all_major")}
            options={[]}
            value={filters.major_id}
            onChange={(v) => onFilterChange("major_id", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.teacher.filters.all_work_status")}
            options={[
              { value: "", label: t("management_user_page.teacher.filters.all_work_status") },
              { value: "working", label: t("common.working") },
              { value: "not_working", label: t("common.not_working") },
            ]}
            value={filters.work_status || ""}
            onChange={(v) => onFilterChange("work_status", v as string)}
          />
          <UniSelect
            className="w-40 shrink-0"
            placeholder={t("management_user_page.teacher.filters.all_gender")}
            options={[
              { value: "", label: t("management_user_page.teacher.filters.all_gender") },
              { value: "male", label: t("common.male") },
              { value: "female", label: t("common.female") },
              { value: "other", label: t("common.other") },
            ]}
            value={filters.gender || ""}
            onChange={(v) => onFilterChange("gender", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.teacher.filters.all_academic_degree")}
            options={[
              { value: "", label: t("management_user_page.teacher.filters.all_academic_degree") },
              { value: "formal", label: t("common.formal") },
              { value: "transfer", label: t("common.transfer") },
            ]}
            value={filters.academic_degree}
            onChange={(v) => onFilterChange("academic_degree", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.teacher.filters.all_position")}
            options={[]}
            value={filters.position}
            onChange={(v) => onFilterChange("position", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.teacher.filters.all_employment_type")}
            options={[
              { value: "", label: t("management_user_page.teacher.filters.all_employment_type") },
              { value: "formal", label: t("common.formal") },
              { value: "transfer", label: t("common.transfer") },
            ]}
            value={filters.employment_type}
            onChange={(v) => onFilterChange("employment_type", v as string)}
          />
        </>
      }
      searchValue={filters.keyword}
      onSearchChange={(v) => onFilterChange("keyword", v)}
      searchPlaceholder={t("management_user_page.teacher.filters.search_by_lecturer_name")}
    />
  );
};

export default FilterSection;
