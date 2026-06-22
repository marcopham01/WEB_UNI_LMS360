// Import Dependencies
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

// Local Imports
import * as cells from "./AccountLecturerCells";
import { Lecturer } from "@/apis";
import {
  SelectCell,
  SelectHeader,
} from "@/components/shared/table/SelectCheckbox";

// Extended Lecturer interface for account management
interface AccountLecturer extends Lecturer {
  username?: string;
  role?: string;
  cccd?: string;
  is_locked?: boolean;
}

// ----------------------------------------------------------------------

export function createAccountLecturerColumns(
  t: TFunction,
): ColumnDef<AccountLecturer>[] {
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
      label: t("management_user_page.teacher.columns.stt"),
      header: t("management_user_page.teacher.columns.stt"),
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
      id: "user_fullname",
      accessorKey: "user_fullname",
      header: t("management_user_page.teacher.columns.fullname"),
      label: t("management_user_page.teacher.columns.fullname"),
      cell: cells.FullNameCell,
      size: 200,
    },
    {
      id: "account_status",
      header: t("management_user_page.teacher.columns.account_status"),
      label: t("management_user_page.teacher.columns.account_status"),
      cell: cells.AccountStatusCell,
      size: 150,
    },
    {
      id: "role",
      header: "Phân quyền vai trò",
      label: "Phân quyền vai trò",
      cell: cells.RoleCell,
      size: 150,
    },
    {
      id: "user_birthday",
      accessorKey: "user_birthday",
      header: t("management_user_page.teacher.columns.birthday"),
      label: t("management_user_page.teacher.columns.birthday"),
      cell: cells.BirthdayCell,
      size: 120,
    },
    {
      id: "cccd",
      accessorKey: "cccd",
      header: "CCCD",
      label: "CCCD",
      cell: cells.CccdCell,
      size: 120,
    },
    {
      id: "user_phone",
      accessorKey: "user_phone",
      header: t("management_user_page.teacher.columns.phone"),
      label: t("management_user_page.teacher.columns.phone"),
      cell: cells.PhoneCell,
      size: 120,
    },
    {
      id: "user_email",
      accessorKey: "user_email",
      header: t("management_user_page.teacher.columns.email"),
      label: t("management_user_page.teacher.columns.email"),
      cell: cells.EmailCell,
      size: 200,
    },
    {
      id: "employee_code",
      accessorKey: "employee_code",
      header: t("management_user_page.teacher.columns.employee_code"),
      label: t("management_user_page.teacher.columns.employee_code"),
      cell: cells.EmployeeCodeCell,
      size: 120,
    },
    {
      id: "major_name",
      accessorKey: "major_name",
      header: t("management_user_page.teacher.columns.major"),
      label: t("management_user_page.teacher.columns.major"),
      cell: cells.MajorCell,
      size: 150,
    },
    {
      id: "faculty_name",
      accessorKey: "faculty_name",
      header: t("management_user_page.teacher.columns.faculty"),
      label: t("management_user_page.teacher.columns.faculty"),
      cell: cells.FacultyCell,
      size: 150,
    },
    {
      id: "actions",
      header: t("management_user_page.teacher.columns.actions", "Thao tác"),
      label: t("management_user_page.teacher.columns.actions", "Thao tác"),
      cell: cells.ActionsCell,
      enableSorting: false,
      size: 80,
    },
  ];
}
