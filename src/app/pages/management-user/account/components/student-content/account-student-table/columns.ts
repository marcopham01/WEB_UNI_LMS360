// Import Dependencies
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

// Local Imports
import * as cells from "./AccountStudentCells";
import { AccountStudent } from "./index";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

// ----------------------------------------------------------------------

export function createAccountStudentColumns(
  t: TFunction,
): ColumnDef<AccountStudent>[] {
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
      id: "username",
      accessorKey: "username",
      header: "Tên đăng nhập",
      label: "Tên đăng nhập",
      cell: cells.UsernameCell,
      size: 150,
    },
    {
      id: "fullname",
      accessorKey: "fullname",
      header: "Họ và tên",
      label: "Họ và tên",
      cell: cells.FullNameCell,
      size: 200,
    },
    {
      id: "date_of_birth",
      accessorKey: "date_of_birth",
      header: "Ngày sinh",
      label: "Ngày sinh",
      cell: cells.BirthdayCell,
      size: 120,
    },
    {
      id: "identity_card",
      accessorKey: "identity_card",
      header: "CCCD",
      label: "CCCD",
      cell: cells.CccdCell,
      size: 120,
    },
    {
      id: "phone",
      accessorKey: "phone",
      header: "Số điện thoại",
      label: "Số điện thoại",
      cell: cells.PhoneCell,
      size: 120,
    },
    {
      id: "email",
      accessorKey: "email",
      header: "Email",
      label: "Email",
      cell: cells.EmailCell,
      size: 200,
    },
    {
      id: "code",
      accessorKey: "code",
      header: "Mã sinh viên",
      label: "Mã sinh viên",
      cell: cells.StudentIdCell,
      size: 120,
    },
    {
      id: "academic_year_name",
      accessorKey: "academic_year_name",
      header: "Niên khóa",
      label: "Niên khóa",
      cell: cells.AcademicYearCell,
      size: 120,
    },
    {
      id: "nominal_class_name",
      accessorKey: "nominal_class_name",
      header: "Lớp danh nghĩa",
      label: "Lớp danh nghĩa",
      cell: cells.NominalClassCell,
      size: 120,
    },
    {
      id: "training_program_name",
      accessorKey: "training_program_name",
      header: "Chương trình đào tạo",
      label: "Chương trình đào tạo",
      cell: cells.TrainingProgramCell,
      size: 200,
    },
    {
      id: "major_name",
      accessorKey: "major_name",
      header: "Thuộc ngành",
      label: "Thuộc ngành",
      cell: cells.MajorCell,
      size: 150,
    },
    {
      id: "faculty_name",
      accessorKey: "faculty_name",
      header: "Thuộc khoa",
      label: "Thuộc khoa",
      cell: cells.FacultyCell,
      size: 150,
    },
    {
      id: "account_status",
      accessorKey: "status",
      header: "Trạng thái tài khoản",
      label: "Trạng thái tài khoản",
      cell: cells.AccountStatusCell,
      size: 150,
    },
    {
      id: "actions",
      header: "Thao tác",
      label: "Thao tác",
      cell: cells.ActionsCell,
      enableSorting: false,
      size: 80,
    },
  ];
}
