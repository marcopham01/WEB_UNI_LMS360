// Import Dependencies
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

// Local Imports
import * as cells from "./NominalClassCells";
import { NominalClassType } from "../../type";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

// ----------------------------------------------------------------------

export function createNominalClassColumns(
  t: TFunction,
): ColumnDef<NominalClassType>[] {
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
      label: "STT",
      header: "STT",
      cell: cells.SttCell,
      size: 50,
    },
    {
      id: "code",
      accessorKey: "code",
      header: "Mã lớp danh nghĩa",
      label: "Mã lớp danh nghĩa",
      cell: cells.CodeCell,
      size: 150,
    },
    {
      id: "title",
      accessorKey: "title",
      header: "Tên lớp danh nghĩa",
      label: "Tên lớp danh nghĩa",
      cell: cells.TitleCell,
      size: 250,
    },
    {
      id: "academic_year_text",
      accessorKey: "academic_year_text",
      header: "Niên khóa",
      label: "Niên khóa",
      cell: cells.AcademicYearCell,
      size: 140,
    },
    {
      id: "program_name",
      accessorKey: "program_name",
      header: "Thuộc CTĐT",
      label: "Thuộc CTĐT",
      cell: cells.ProgramNameCell,
      size: 200,
    },
    {
      id: "major_name",
      accessorKey: "major_name",
      header: "Thuộc ngành",
      label: "Thuộc ngành",
      cell: cells.MajorNameCell,
      size: 150,
    },
    {
      id: "faculty_name",
      accessorKey: "faculty_name",
      header: "Thuộc khoa",
      label: "Thuộc khoa",
      cell: cells.FacultyNameCell,
      size: 150,
    },
    {
      id: "status",
      accessorKey: "status",
      header: "Trạng thái",
      label: "Trạng thái",
      cell: cells.StatusCell,
      size: 120,
    },
    {
      id: "created_at",
      accessorKey: "created_at",
      header: "Ngày tạo",
      label: "Ngày tạo",
      cell: cells.CreatedAtCell,
      size: 120,
    },
    {
      id: "updated_at",
      accessorKey: "updated_at",
      header: "Ngày cập nhật",
      label: "Ngày cập nhật",
      cell: cells.UpdatedAtCell,
      size: 120,
    },
    {
      id: "updated_by",
      accessorKey: "updated_by",
      header: "Người cập nhật",
      label: "Người cập nhật",
      cell: cells.UpdatedByCell,
      size: 120,
    },
    {
      id: "actions",
      header: t("academic_ops.common.actions", "Thao tác"),
      label: t("academic_ops.common.actions", "Thao tác"),
      cell: cells.ActionsCell,
      enableSorting: false,
      size: 80,
    },
  ];
}
