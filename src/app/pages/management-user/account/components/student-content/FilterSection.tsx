import { UniSelect } from "@/components/shared/select/UniSelect";
import { FilterBar } from "@/components/shared/FilterBar";
import React from "react";
import { useTranslation } from "react-i18next";

export type FilterStudentProps = {
  status: string;
  faculty_id: string;
  major_id: string;
  training_program: string;
  academic_year: string;
  nominal_class: string;
  keyword: string;
};

type FilterSectionProps = {
  filters: FilterStudentProps;
  onFilterChange: (field: keyof FilterStudentProps, value: string) => void;
};

const FilterSection = ({ filters, onFilterChange }: FilterSectionProps) => {
  const { t } = useTranslation();

  return (
    <FilterBar
      filters={
        <>
          <UniSelect
            className="w-44 shrink-0"
            placeholder="Đang hoạt động"
            options={[
              { label: "Tất cả trạng thái", value: "" },
              { label: t("common.active", "Đang hoạt động"), value: "active" },
              { label: t("common.inactive", "Không hoạt động"), value: "inactive" },
            ]}
            value={filters.status}
            onChange={(v) => onFilterChange("status", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder="Tất cả các khoa"
            options={[{ label: "Tất cả các khoa", value: "" }]}
            value={filters.faculty_id}
            onChange={(v) => onFilterChange("faculty_id", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder="Tất cả các ngành"
            options={[{ label: "Tất cả các ngành", value: "" }]}
            value={filters.major_id}
            onChange={(v) => onFilterChange("major_id", v as string)}
          />
          <UniSelect
            className="w-52 shrink-0"
            placeholder="Tất cả Chương trình đào tạo"
            options={[{ label: "Tất cả Chương trình đào tạo", value: "" }]}
            value={filters.training_program}
            onChange={(v) => onFilterChange("training_program", v as string)}
          />
          <UniSelect
            className="w-44 shrink-0"
            placeholder="Tất cả niên khóa"
            options={[{ label: "Tất cả niên khóa", value: "" }]}
            value={filters.academic_year}
            onChange={(v) => onFilterChange("academic_year", v as string)}
          />
          <UniSelect
            className="w-48 shrink-0"
            placeholder="Tất cả lớp danh nghĩa"
            options={[{ label: "Tất cả lớp danh nghĩa", value: "" }]}
            value={filters.nominal_class}
            onChange={(v) => onFilterChange("nominal_class", v as string)}
          />
        </>
      }
      searchValue={filters.keyword}
      onSearchChange={(v) => onFilterChange("keyword", v)}
      searchPlaceholder="Tìm kiếm theo tên sinh viên..."
    />
  );
};

export default FilterSection;
