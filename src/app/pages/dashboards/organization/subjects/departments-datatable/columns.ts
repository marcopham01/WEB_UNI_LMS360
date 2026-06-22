// Import Dependencies
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

// Local Imports
import {
  DepartmentNameCell,
  StatusCell,
  DescriptionCell,
  SttCell,
  ActionsCell,
  HeadOfDepartmentCell,
} from "./departmentCells";
import { Department } from "./departmentTypes";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

// ----------------------------------------------------------------------

export function createDepartmentColumns(t: TFunction): ColumnDef<Department>[] {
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
      label: t("departments_page.columns.stt"),
      header: t("departments_page.columns.stt"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("departments_page.columns.code"),
      label: t("departments_page.columns.code"),
      size: 100,
    },
    {
      id: "title",
      accessorKey: "title",
      header: t("departments_page.columns.title"),
      label: t("departments_page.columns.title"),
      cell: DepartmentNameCell,
      size: 200,
    },
    {
      id: "is_active",
      accessorKey: "is_active",
      header: t("departments_page.columns.status"),
      label: t("departments_page.columns.status"),
      cell: StatusCell,
      filterColumn: "searchableSelect",
      filterFn: "arrIncludesSome",
      size: 120,
    },
    {
      id: "description",
      accessorKey: "description",
      header: t("departments_page.columns.description"),
      label: t("departments_page.columns.description"),
      cell: DescriptionCell,
      size: 150,
    },
    {
      id: "department_user_id",
      accessorKey: "department_user_id",
      header: t("departments_page.columns.head_of_department"),
      label: t("departments_page.columns.head_of_department"),
      cell: (ctx) =>
        HeadOfDepartmentCell({
          row: ctx.row,
          getValue: () => ctx.row.getValue("department_user_id"),
          lecturers: (ctx.table.options.meta as any)?.lecturers || [],
        }),
      size: 150,
    },
    {
      id: "note",
      accessorKey: "note",
      header: t("departments_page.columns.note"),
      label: t("departments_page.columns.note"),
      size: 150,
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
      id: "faculty_id",
      accessorKey: "faculty_id",
      isHiddenColumn: true,
    },
    {
      id: "course_id",
      accessorKey: "course_id",
      isHiddenColumn: true,
    },
    {
      id: "created_at",
      accessorKey: "created_at",
      isHiddenColumn: true,
    },
  ];
}
