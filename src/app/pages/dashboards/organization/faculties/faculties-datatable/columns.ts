// Import Dependencies
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

// Local Imports
import {
  FacultyNameCell,
  StatusCell,
  DescriptionCell,
  SttCell,
  ActionsCell,
  DeanNameCell,
} from "./facultyCells";
import { Faculty } from "./facultyTypes";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

// ----------------------------------------------------------------------

export function createFacultyColumns(t: TFunction): ColumnDef<Faculty>[] {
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
      label: t("faculties_page.columns.stt"),
      header: t("faculties_page.columns.stt"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("faculties_page.columns.code"),
      label: t("faculties_page.columns.code"),
      size: 100,
    },
    {
      id: "title",
      accessorKey: "title",
      header: t("faculties_page.columns.title"),
      label: t("faculties_page.columns.title"),
      cell: FacultyNameCell,
      size: 200,
    },
    {
      id: "is_active",
      accessorKey: "is_active",
      header: t("faculties_page.columns.status"),
      label: t("faculties_page.columns.status"),
      cell: StatusCell,
      filterColumn: "searchableSelect",
      filterFn: "arrIncludesSome",
      size: 120,
    },
    {
      id: "description",
      accessorKey: "description",
      header: t("faculties_page.columns.description"),
      label: t("faculties_page.columns.description"),
      cell: DescriptionCell,
      size: 150,
    },
    // {
    //   id: "office_location",
    //   accessorKey: "office_location",
    //   header: t("faculties_page.columns.office_location"),
    //   label: t("faculties_page.columns.office_location"),
    //   size: 150,
    // },
    {
      id: "major_related",
      accessorKey: "major_related",
      header: t("faculties_page.columns.major_related"),
      label: t("faculties_page.columns.major_related"),
      size: 150,
    },
        {
      id: "subject_related",
      accessorKey: "subject_related",
      header: t("faculties_page.columns.subject_related"),
      label: t("faculties_page.columns.subject_related"),
      size: 150,
    },
    {
      id: "dean_user_id",
      accessorKey: "dean_user_id",
      header: t("faculties_page.columns.dean", { defaultValue: "Trưởng khoa" }),
      label: t("faculties_page.columns.dean", { defaultValue: "Trưởng khoa" }),
      cell: ({ row, table }) => DeanNameCell({ row, table }),
      size: 150,
    },
    {
      id: "note",
      accessorKey: "note",
      header: t("faculties_page.columns.note"),
      label: t("faculties_page.columns.note"),
      size: 180,
    },
    {
      id: "established_date",
      accessorKey: "established_date",
      isHiddenColumn: true,
    },
    {
      id: "updated_at",
      accessorKey: "updated_at",
      isHiddenColumn: true,
    },
    {
      id: "actions",
      header: t("academic_ops.common.actions", "Thao tác"),
      label: t("academic_ops.common.actions", "Thao tác"),
      cell: ActionsCell,
      enableSorting: false,
      size: 80,
    },
    {
      id: "school_id",
      accessorKey: "school_id",
      isHiddenColumn: true,
    },
    {
      id: "created_by",
      accessorKey: "created_by",
      isHiddenColumn: true,
    },
  ];
}
