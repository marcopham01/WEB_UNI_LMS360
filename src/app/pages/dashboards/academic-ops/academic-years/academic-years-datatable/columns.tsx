import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { AcademicYear } from "@/apis/modules/academic_years";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";
import {
  SttCell,
  StatusCell,
  DateCell,
  ActionsCell,
} from "./cells";

export function createAcademicYearColumns(t: TFunction): ColumnDef<AcademicYear>[] {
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
      label: t("academic_ops.academic_years.columns.stt", "STT"),
      header: t("academic_ops.academic_years.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("academic_ops.academic_years.columns.code", "Mã"),
      label: t("academic_ops.academic_years.columns.code", "Mã"),
      size: 120,
    },
    {
      id: "name",
      accessorKey: "name",
      header: t("academic_ops.academic_years.columns.name", "Tên niên khóa"),
      label: t("academic_ops.academic_years.columns.name", "Tên niên khóa"),
      size: 200,
    },
    {
      id: "start_date",
      accessorKey: "start_date",
      header: t("academic_ops.academic_years.columns.start_date", "Ngày bắt đầu"),
      label: t("academic_ops.academic_years.columns.start_date", "Ngày bắt đầu"),
      cell: DateCell,
      size: 130,
    },
    {
      id: "end_date",
      accessorKey: "end_date",
      header: t("academic_ops.academic_years.columns.end_date", "Ngày kết thúc"),
      label: t("academic_ops.academic_years.columns.end_date", "Ngày kết thúc"),
      cell: DateCell,
      size: 130,
    },
    {
      id: "is_current",
      accessorKey: "is_current",
      header: t("academic_ops.academic_years.columns.is_current", "Hiện tại"),
      label: t("academic_ops.academic_years.columns.is_current", "Hiện tại"),
      cell: ({ getValue }) => {
        const val = getValue<boolean>();
        return (
          <span className={val ? "font-medium text-green-600" : "text-gray-400"}>
            {val
              ? t("academic_ops.common.yes", "Có")
              : t("academic_ops.common.no", "Không")}
          </span>
        );
      },
      size: 100,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("academic_ops.academic_years.columns.status", "Trạng thái"),
      label: t("academic_ops.academic_years.columns.status", "Trạng thái"),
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
