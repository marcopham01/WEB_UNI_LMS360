import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { Major } from "./majorTypes";
import { NameCell, StatusCell, SttCell, ActionsCell } from "./majorCells";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

export function createMajorColumns(t: TFunction): ColumnDef<Major>[] {
  return [
    {
      id: "select",
      header: SelectHeader,
      cell: SelectCell,
      size: 50,
      label: "Row Selection",
    },
    {
      id: "stt",
      header: t("faculties_page.columns.stt"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("majors_page.columns.code"),
      size: 100,
    },
    {
      id: "title",
      accessorKey: "title",
      header: t("majors_page.columns.title"),
      cell: NameCell,
      size: 220,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("majors_page.columns.status"),
      cell: StatusCell,
      size: 120,
    },
    {
      id: "faculty",
      accessorKey: "faculty_name",
      header: t("majors_page.columns.faculty"),
      size: 200,
    },
    {
      id: "number_of_programs",
      accessorKey: "number_of_programs",
      header: t("majors_page.columns.number_of_programs"),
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
