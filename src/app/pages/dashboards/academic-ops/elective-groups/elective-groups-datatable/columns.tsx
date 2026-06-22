import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { ElectiveGroup } from "@/apis/modules/elective_groups";
import { SelectCell, SelectHeader } from "@/components/shared/table/SelectCheckbox";
import { SttCell } from "./cells";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

export function createElectiveGroupColumns(t: TFunction): ColumnDef<ElectiveGroup>[] {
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
      label: t("academic_ops.elective_groups.columns.stt", "STT"),
      header: t("academic_ops.elective_groups.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "group_code",
      accessorKey: "group_code",
      header: t("academic_ops.elective_groups.columns.group_code", "Mã nhóm"),
      label: t("academic_ops.elective_groups.columns.group_code", "Mã nhóm"),
      size: 120,
    },
    {
      id: "name",
      accessorKey: "name",
      header: t("academic_ops.elective_groups.columns.name", "Tên nhóm tự chọn"),
      label: t("academic_ops.elective_groups.columns.name", "Tên nhóm tự chọn"),
      size: 220,
    },
    {
      id: "min_credits",
      accessorKey: "min_credits",
      header: t("academic_ops.elective_groups.columns.min_credits", "Tín chỉ tối thiểu"),
      label: t("academic_ops.elective_groups.columns.min_credits", "Tín chỉ tối thiểu"),
      size: 140,
    },
    {
      id: "description",
      accessorKey: "description",
      header: t("academic_ops.elective_groups.columns.description", "Mô tả"),
      label: t("academic_ops.elective_groups.columns.description", "Mô tả"),
      size: 200,
    },
    {
      id: "actions",
      header: t("academic_ops.common.actions", "Thao tác"),
      label: t("academic_ops.common.actions", "Thao tác"),
      cell: ({ row, table }) => <RowActionsCell row={row} table={table} />,
      enableSorting: false,
      size: 80,
    },
  ];
}
