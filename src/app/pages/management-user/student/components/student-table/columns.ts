// Import Dependencies
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

// Local Imports
import * as cells from "./StudentCells";
import { Student } from "@/apis";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

// ----------------------------------------------------------------------

export function createStudentColumns(t: TFunction): ColumnDef<Student>[] {
  return [
    {
      id: "select",
      header: SelectHeader,
      cell: SelectCell,
      size: 40,
    },
    {
      id: "stt",
      header: t("management_user_page.student.columns.stt"),
      cell: cells.SttCell,
      size: 50,
    },
    {
      id: "user_fullname",
      accessorKey: "user_fullname",
      header: t("management_user_page.student.columns.fullname"),
      cell: cells.StudentNameCell,
      size: 180,
    },
    {
      id: "user_email",
      accessorKey: "user_email",
      header: t("management_user_page.student.columns.email"),
      cell: cells.UserEmailCell,
      size: 180,
    },
    {
      id: "account_status",
      header: t("management_user_page.student.columns.account_status"),
      cell: cells.AccountStatusCell,
      size: 130,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("management_user_page.student.columns.student_code"),
      cell: cells.StudentCodeCell,
      size: 110,
    },
    {
      id: "user_phone",
      accessorKey: "user_phone",
      header: t("management_user_page.student.columns.phone"),
      cell: cells.UserPhoneCell,
      size: 110,
    },
    {
      id: "user_gender",
      accessorKey: "user_gender",
      header: t("management_user_page.student.columns.gender"),
      cell: cells.UserGenderCell,
      size: 80,
    },
    {
      id: "faculty_name",
      accessorKey: "faculty_name",
      header: t("management_user_page.student.columns.faculty"),
      cell: cells.FacultyNameCell,
      size: 140,
    },
    {
      id: "major_name",
      accessorKey: "major_name",
      header: t("management_user_page.student.columns.major"),
      cell: cells.MajorNameCell,
      size: 140,
    },
    {
      id: "nominal_class",
      accessorKey: "nominal_class",
      header: t("management_user_page.student.columns.nominal_class"),
      cell: cells.NominalClassCell,
      size: 130,
    },
    {
      id: "academic_status",
      accessorKey: "academic_status",
      header: t("management_user_page.student.columns.academic_status"),
      cell: cells.AcademicStatusCell,
      size: 120,
    },
    {
      id: "actions",
      header: t("academic_ops.common.actions", "Thao tác"),
      cell: cells.ActionsCell,
      enableSorting: false,
      size: 80,
    },
  ];
}
