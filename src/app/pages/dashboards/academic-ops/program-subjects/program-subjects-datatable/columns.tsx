import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { ProgramSubject } from "@/apis/modules/program_subjects";
import { SelectCell, SelectHeader } from "@/components/shared/table/SelectCheckbox";
import { SttCell, IsRequiredCell, ActionsCell } from "./cells";

export function createProgramSubjectColumns(t: TFunction): ColumnDef<ProgramSubject>[] {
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
      label: t("academic_ops.program_subjects.columns.stt", "STT"),
      header: t("academic_ops.program_subjects.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "subject_code",
      accessorKey: "subject_code",
      header: t("academic_ops.program_subjects.columns.subject_code", "Mã học phần"),
      label: t("academic_ops.program_subjects.columns.subject_code", "Mã học phần"),
      size: 130,
    },
    {
      id: "subject_name",
      accessorKey: "subject_name",
      header: t("academic_ops.program_subjects.columns.subject_name", "Tên học phần"),
      label: t("academic_ops.program_subjects.columns.subject_name", "Tên học phần"),
      size: 220,
    },
    {
      id: "credits",
      accessorKey: "credits",
      header: t("academic_ops.program_subjects.columns.credits", "Số tín chỉ"),
      label: t("academic_ops.program_subjects.columns.credits", "Số tín chỉ"),
      size: 100,
    },
    {
      id: "semester_no",
      accessorKey: "semester_no",
      header: t("academic_ops.program_subjects.columns.semester_no", "Học kỳ"),
      label: t("academic_ops.program_subjects.columns.semester_no", "Học kỳ"),
      size: 90,
    },
    {
      id: "is_required",
      accessorKey: "is_required",
      header: t("academic_ops.program_subjects.columns.is_required", "Loại"),
      label: t("academic_ops.program_subjects.columns.is_required", "Loại"),
      cell: IsRequiredCell,
      size: 110,
    },
    {
      id: "elective_group_id",
      accessorKey: "elective_group_id",
      header: t("academic_ops.program_subjects.columns.elective_group", "Nhóm tự chọn"),
      label: t("academic_ops.program_subjects.columns.elective_group", "Nhóm tự chọn"),
      size: 140,
      cell: ({ getValue }) => {
        const val = getValue<number | null>();
        return <span>{val ?? "—"}</span>;
      },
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
