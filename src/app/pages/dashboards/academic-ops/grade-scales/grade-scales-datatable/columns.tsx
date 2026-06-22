import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { GradeScale } from "@/apis/modules/grade_scales";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";
import {
  SttCell,
  IsPassCell,
  CountsGpaCell,
  ActionsCell,
} from "./cells";

export function createGradeScaleColumns(t: TFunction): ColumnDef<GradeScale>[] {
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
      label: t("academic_ops.grade_scales.columns.stt", "STT"),
      header: t("academic_ops.grade_scales.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "order_no",
      accessorKey: "order_no",
      header: t("academic_ops.grade_scales.columns.order_no", "Thu tu"),
      label: t("academic_ops.grade_scales.columns.order_no", "Thu tu"),
      size: 80,
    },
    {
      id: "letter",
      accessorKey: "letter",
      header: t("academic_ops.grade_scales.columns.letter", "Xep loai"),
      label: t("academic_ops.grade_scales.columns.letter", "Xep loai"),
      size: 100,
    },
    {
      id: "min_score",
      accessorKey: "min_score",
      header: t("academic_ops.grade_scales.columns.min_score", "Diem toi thieu"),
      label: t("academic_ops.grade_scales.columns.min_score", "Diem toi thieu"),
      size: 130,
    },
    {
      id: "max_score",
      accessorKey: "max_score",
      header: t("academic_ops.grade_scales.columns.max_score", "Diem toi da"),
      label: t("academic_ops.grade_scales.columns.max_score", "Diem toi da"),
      size: 130,
    },
    {
      id: "grade_point",
      accessorKey: "grade_point",
      header: t("academic_ops.grade_scales.columns.grade_point", "Diem chu"),
      label: t("academic_ops.grade_scales.columns.grade_point", "Diem chu"),
      size: 100,
    },
    {
      id: "is_pass",
      accessorKey: "is_pass",
      header: t("academic_ops.grade_scales.columns.is_pass", "Dat/Truot"),
      label: t("academic_ops.grade_scales.columns.is_pass", "Dat/Truot"),
      cell: IsPassCell,
      size: 100,
    },
    {
      id: "counts_gpa",
      accessorKey: "counts_gpa",
      header: t("academic_ops.grade_scales.columns.counts_gpa", "Tinh GPA"),
      label: t("academic_ops.grade_scales.columns.counts_gpa", "Tinh GPA"),
      cell: CountsGpaCell,
      size: 100,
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
