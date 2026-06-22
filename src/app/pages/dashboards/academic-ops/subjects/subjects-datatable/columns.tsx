import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { UniSubject } from "@/apis/modules/uni_subjects";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";
import {
  SttCell,
  SubjectTypeCell,
  GradeKindCell,
  StatusCell,
  ActionsCell,
} from "./cells";

export function createSubjectColumns(t: TFunction): ColumnDef<UniSubject>[] {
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
      label: t("academic_ops.subjects.columns.stt", "STT"),
      header: t("academic_ops.subjects.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("academic_ops.subjects.columns.code", "Mã HP"),
      label: t("academic_ops.subjects.columns.code", "Mã HP"),
      size: 120,
    },
    {
      id: "name",
      accessorKey: "name",
      header: t("academic_ops.subjects.columns.name", "Tên học phần"),
      label: t("academic_ops.subjects.columns.name", "Tên học phần"),
      size: 220,
    },
    {
      id: "english_name",
      accessorKey: "english_name",
      header: t("academic_ops.subjects.columns.english_name", "Tên tiếng Anh"),
      label: t("academic_ops.subjects.columns.english_name", "Tên tiếng Anh"),
      size: 200,
    },
    {
      id: "credits",
      accessorKey: "credits",
      header: t("academic_ops.subjects.columns.credits", "Số TC"),
      label: t("academic_ops.subjects.columns.credits", "Số TC"),
      size: 80,
    },
    {
      id: "theory_hours",
      accessorKey: "theory_hours",
      header: t("academic_ops.subjects.columns.theory_hours", "Tiết LT"),
      label: t("academic_ops.subjects.columns.theory_hours", "Tiết LT"),
      size: 90,
    },
    {
      id: "practice_hours",
      accessorKey: "practice_hours",
      header: t("academic_ops.subjects.columns.practice_hours", "Tiết TH"),
      label: t("academic_ops.subjects.columns.practice_hours", "Tiết TH"),
      size: 90,
    },
    {
      id: "subject_type",
      accessorKey: "subject_type",
      header: t("academic_ops.subjects.columns.subject_type", "Loại HP"),
      label: t("academic_ops.subjects.columns.subject_type", "Loại HP"),
      cell: SubjectTypeCell,
      size: 120,
    },
    {
      id: "grade_kind",
      accessorKey: "grade_kind",
      header: t("academic_ops.subjects.columns.grade_kind", "Hình thức đánh giá"),
      label: t("academic_ops.subjects.columns.grade_kind", "Hình thức đánh giá"),
      cell: GradeKindCell,
      size: 150,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("academic_ops.subjects.columns.status", "Trạng thái"),
      label: t("academic_ops.subjects.columns.status", "Trạng thái"),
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
