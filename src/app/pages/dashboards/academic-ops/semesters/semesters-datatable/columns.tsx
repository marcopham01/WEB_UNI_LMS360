import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { Semester } from "@/apis/modules/semesters";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";
import {
  SttCell,
  TermTypeCell,
  IsCurrentCell,
  StatusCell,
  ActionsCell,
} from "./cells";

export function createSemesterColumns(t: TFunction): ColumnDef<Semester>[] {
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
      label: t("academic_ops.semesters.columns.stt", "STT"),
      header: t("academic_ops.semesters.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("academic_ops.semesters.columns.code", "Mã"),
      label: t("academic_ops.semesters.columns.code", "Mã"),
      size: 120,
    },
    {
      id: "name",
      accessorKey: "name",
      header: t("academic_ops.semesters.columns.name", "Tên học kỳ"),
      label: t("academic_ops.semesters.columns.name", "Tên học kỳ"),
      size: 200,
    },
    {
      id: "order_no",
      accessorKey: "order_no",
      header: t("academic_ops.semesters.columns.order_no", "Thứ tự"),
      label: t("academic_ops.semesters.columns.order_no", "Thứ tự"),
      size: 80,
    },
    {
      id: "term_type",
      accessorKey: "term_type",
      header: t("academic_ops.semesters.columns.term_type", "Loại kỳ"),
      label: t("academic_ops.semesters.columns.term_type", "Loại kỳ"),
      cell: TermTypeCell,
      size: 130,
    },
    {
      id: "is_current",
      accessorKey: "is_current",
      header: t("academic_ops.semesters.columns.is_current", "Hiện tại"),
      label: t("academic_ops.semesters.columns.is_current", "Hiện tại"),
      cell: IsCurrentCell,
      size: 100,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("academic_ops.semesters.columns.status", "Trạng thái"),
      label: t("academic_ops.semesters.columns.status", "Trạng thái"),
      cell: StatusCell,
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
