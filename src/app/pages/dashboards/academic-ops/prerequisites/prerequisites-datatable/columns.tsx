import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { SubjectPrerequisite } from "@/apis/modules/subject_prerequisites";
import { SelectCell, SelectHeader } from "@/components/shared/table/SelectCheckbox";
import { SttCell, RelationCell } from "./cells";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

export function createPrerequisiteColumns(t: TFunction): ColumnDef<SubjectPrerequisite>[] {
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
      label: t("academic_ops.prerequisites.columns.stt", "STT"),
      header: t("academic_ops.prerequisites.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "required_subject_code",
      accessorKey: "required_subject_code",
      header: t("academic_ops.prerequisites.columns.required_subject_code", "Mã HP điều kiện"),
      label: t("academic_ops.prerequisites.columns.required_subject_code", "Mã HP điều kiện"),
      size: 150,
    },
    {
      id: "required_subject_name",
      accessorKey: "required_subject_name",
      header: t("academic_ops.prerequisites.columns.required_subject_name", "Tên HP điều kiện"),
      label: t("academic_ops.prerequisites.columns.required_subject_name", "Tên HP điều kiện"),
      size: 220,
    },
    {
      id: "relation",
      accessorKey: "relation",
      header: t("academic_ops.prerequisites.columns.relation", "Quan hệ"),
      label: t("academic_ops.prerequisites.columns.relation", "Quan hệ"),
      cell: RelationCell,
      size: 130,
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
