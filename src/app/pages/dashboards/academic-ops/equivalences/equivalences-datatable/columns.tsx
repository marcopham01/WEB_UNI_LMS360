import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { SubjectEquivalence } from "@/apis/modules/subject_equivalences";
import { SelectCell, SelectHeader } from "@/components/shared/table/SelectCheckbox";
import { SttCell, DirectionCell } from "./cells";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

export function createEquivalenceColumns(t: TFunction): ColumnDef<SubjectEquivalence>[] {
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
      label: t("academic_ops.equivalences.columns.stt", "STT"),
      header: t("academic_ops.equivalences.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "equivalent_subject_code",
      accessorKey: "equivalent_subject_code",
      header: t("academic_ops.equivalences.columns.equivalent_subject_code", "Mã HP tương đương"),
      label: t("academic_ops.equivalences.columns.equivalent_subject_code", "Mã HP tương đương"),
      size: 160,
    },
    {
      id: "equivalent_subject_name",
      accessorKey: "equivalent_subject_name",
      header: t("academic_ops.equivalences.columns.equivalent_subject_name", "Tên HP tương đương"),
      label: t("academic_ops.equivalences.columns.equivalent_subject_name", "Tên HP tương đương"),
      size: 220,
    },
    {
      id: "direction",
      accessorKey: "direction",
      header: t("academic_ops.equivalences.columns.direction", "Chiều"),
      label: t("academic_ops.equivalences.columns.direction", "Chiều"),
      cell: DirectionCell,
      size: 120,
    },
    {
      id: "note",
      accessorKey: "note",
      header: t("academic_ops.equivalences.columns.note", "Ghi chú"),
      label: t("academic_ops.equivalences.columns.note", "Ghi chú"),
      size: 180,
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
