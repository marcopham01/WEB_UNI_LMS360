import { UniSelect } from "@/components/shared/select/UniSelect";
import { FilterBar } from "@/components/shared/FilterBar";
import React from "react";
import { useTranslation } from "react-i18next";

import useMajors from "@/app/pages/management-user/services/useMajors";
import useFaculties from "@/app/pages/management-user/services/useFaculties";

export type FilterLecturerProps = {
  faculty_id: string;
  major_id: string;
  position: string;
  status: string;
  keyword: string;
};

type FilterSectionProps = {
  filters: FilterLecturerProps;
  onFilterChange: (field: keyof FilterLecturerProps, value: string) => void;
};

const FilterSection = ({ filters, onFilterChange }: FilterSectionProps) => {
  const { t } = useTranslation();

  const { faculties } = useFaculties({ per_page: -1 });
  const { majors } = useMajors({ per_page: -1 });

  return (
    <FilterBar
      filters={
        <>
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.account.filters.all_status")}
            options={[
              { label: t("management_user_page.account.filters.all_status"), value: "" },
              { label: t("common.active"), value: "active" },
              { label: t("common.inactive"), value: "inactive" },
            ]}
            value={filters.status}
            onChange={(v) => onFilterChange("status", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.account.filters.all_faculty")}
            options={[
              { label: t("management_user_page.account.filters.all_faculty"), value: "" },
              ...(faculties?.map((f: any) => ({ label: f.title, value: String(f.id) })) ?? []),
            ]}
            value={filters.faculty_id}
            onChange={(v) => onFilterChange("faculty_id", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.account.filters.all_major")}
            options={[
              { label: t("management_user_page.account.filters.all_major"), value: "" },
              ...(majors?.map((m: any) => ({ label: m.title, value: String(m.id) })) ?? []),
            ]}
            value={filters.major_id}
            onChange={(v) => onFilterChange("major_id", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder={t("management_user_page.account.filters.all_position", "Tất cả chức vụ")}
            options={[
              { label: t("management_user_page.account.filters.all_position", "Tất cả chức vụ"), value: "" },
              { label: "Trưởng khoa", value: "Trưởng khoa" },
              { label: "Trưởng bộ môn", value: "Trưởng bộ môn" },
              { label: "Phó trưởng khoa", value: "Phó trưởng khoa" },
              { label: "Giảng viên", value: "Giảng viên" },
              { label: "Giảng viên chính", value: "Giảng viên chính" },
              { label: "Giảng viên cao cấp", value: "Giảng viên cao cấp" },
            ]}
            value={filters.position}
            onChange={(v) => onFilterChange("position", v as string)}
          />
        </>
      }
      searchValue={filters.keyword}
      onSearchChange={(v) => onFilterChange("keyword", v)}
      searchPlaceholder={t(
        "management_user_page.teacher.filters.search_by_lecturer_name",
        "Tìm kiếm theo tên giảng viên...",
      )}
    />
  );
};

export default FilterSection;
