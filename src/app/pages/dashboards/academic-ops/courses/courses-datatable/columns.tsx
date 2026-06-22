import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import { UniCourse } from "@/apis/modules/uni_courses";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";
import {
  SttCell,
  StatusCell,
  ActionsCell,
} from "./cells";

export function createCourseColumns(t: TFunction): ColumnDef<UniCourse>[] {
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
      label: t("academic_ops.courses.columns.stt", "STT"),
      header: t("academic_ops.courses.columns.stt", "STT"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("academic_ops.courses.columns.code", "Mã môn"),
      label: t("academic_ops.courses.columns.code", "Mã môn"),
      size: 120,
    },
    {
      id: "name",
      accessorKey: "name",
      header: t("academic_ops.courses.columns.name", "Tên môn học"),
      label: t("academic_ops.courses.columns.name", "Tên môn học"),
      size: 220,
    },
    {
      id: "english_name",
      accessorKey: "english_name",
      header: t("academic_ops.courses.columns.english_name", "Tên tiếng Anh"),
      label: t("academic_ops.courses.columns.english_name", "Tên tiếng Anh"),
      size: 200,
    },
    {
      id: "department_id",
      accessorKey: "department_id",
      header: t("academic_ops.courses.columns.department_id", "Bộ môn"),
      label: t("academic_ops.courses.columns.department_id", "Bộ môn"),
      size: 120,
    },
    {
      id: "faculty_id",
      accessorKey: "faculty_id",
      header: t("academic_ops.courses.columns.faculty_id", "Khoa"),
      label: t("academic_ops.courses.columns.faculty_id", "Khoa"),
      size: 120,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("academic_ops.courses.columns.status", "Trạng thái"),
      label: t("academic_ops.courses.columns.status", "Trạng thái"),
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
