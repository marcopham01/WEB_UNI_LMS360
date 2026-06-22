// Import Dependencies
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

// Local Imports
import {
  ProgramNameCell,
  StatusCell,
  SttCell,
  ActionsCell,
  FacultyNameCell,
  MajorNameCell,
  CreditsCell,
  DurationCell,
  UpdatedAtDateCell,
} from "./programCells";
import { TrainingProgram } from "./programTypes";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

// ----------------------------------------------------------------------

export function createProgramColumns(t: TFunction): ColumnDef<TrainingProgram>[] {
  return [
    {
      id: "select",
      label: "Row Selection",
      header: SelectHeader,
      cell: SelectCell,
      size: 50,
    },
    {
      id: "stt",
      label: t("programs_page.columns.stt"),
      header: t("programs_page.columns.stt"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "program_name",
      accessorKey: "program_name",
      header: t("programs_page.columns.program_name"),
      label: t("programs_page.columns.program_name"),
      cell: ProgramNameCell,
      size: 200,
    },
    {
      id: "program_id",
      accessorKey: "program_id",
      header: t("programs_page.columns.program_id"),
      label: t("programs_page.columns.program_id"),
      size: 100,
    },
    {
      id: "faculty_name",
      accessorKey: "faculty_name",
      header: t("programs_page.columns.faculty_name"),
      label: t("programs_page.columns.faculty_name"),
      cell: FacultyNameCell,
      size: 150,
    },
    {
      id: "major_name",
      accessorKey: "major_name",
      header: t("programs_page.columns.major_name"),
      label: t("programs_page.columns.major_name"),
      cell: MajorNameCell,
      size: 150,
    },
    {
      id: "training_structure_display_name",
      accessorKey: "training_structure_display_name",
      header: t("programs_page.columns.training_structure"),
      label: t("programs_page.columns.training_structure"),
      size: 120,
    },
    {
      id: "credits_total",
      accessorKey: "credits_total",
      header: t("programs_page.columns.credits_total"),
      label: t("programs_page.columns.credits_total"),
      cell: CreditsCell,
      size: 100,
    },
    {
      id: "duration_years",
      accessorKey: "duration_years",
      header: t("programs_page.columns.duration_years"),
      label: t("programs_page.columns.duration_years"),
      cell: DurationCell,
      size: 100,
    },
    {
      id: "level_display_name",
      accessorKey: "level_display_name",
      header: t("programs_page.columns.level"),
      label: t("programs_page.columns.level"),
      size: 120,
    },
    {
      id: "program_type_display_name",
      accessorKey: "program_type_display_name",
      header: t("programs_page.columns.program_type"),
      label: t("programs_page.columns.program_type"),
      size: 120,
    },
    {
      id: "degree_type_display_name",
      accessorKey: "degree_type_display_name",
      header: t("programs_page.columns.degree_type"),
      label: t("programs_page.columns.degree_type"),
      size: 140,
    },
    {
      id: "education_system_display_name",
      accessorKey: "education_system_display_name",
      header: t("programs_page.columns.education_system"),
      label: t("programs_page.columns.education_system"),
      size: 140,
    },
    {
      id: "delivery_type_display_name",
      accessorKey: "delivery_type_display_name",
      header: t("programs_page.columns.delivery_type"),
      label: t("programs_page.columns.delivery_type"),
      size: 140,
    },
    {
      id: "is_active",
      accessorKey: "is_active",
      header: t("programs_page.columns.status"),
      label: t("programs_page.columns.status"),
      cell: StatusCell,
      filterColumn: "searchableSelect",
      filterFn: "arrIncludesSome",
      size: 120,
    },
    {
      id: "updated_at",
      accessorKey: "updated_at",
      header: t("programs_page.columns.updated_at"),
      label: t("programs_page.columns.updated_at"),
      cell: UpdatedAtDateCell,
      size: 120,
    },
    {
      id: "actions",
      header: t("academic_ops.common.actions", "Thao tác"),
      label: t("academic_ops.common.actions", "Thao tác"),
      cell: ActionsCell,
      enableSorting: false,
      size: 80,
    },
  ];
}
