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
      label: "Row Selection",
      header: SelectHeader,
      cell: SelectCell,
      size: 50,
    },
    {
      id: "stt",
      label: t("management_user_page.student.columns.stt"),
      header: t("management_user_page.student.columns.stt"),
      cell: cells.SttCell,
      size: 50,
    },
    {
      id: "fullname",
      accessorKey: "fullname",
      header: t("management_user_page.student.columns.fullname"),
      label: t("management_user_page.student.columns.fullname"),
      cell: cells.StudentNameCell,
      size: 200,
    },
    {
      id: "account_status",
      header: t("management_user_page.student.columns.account_status"),
      label: t("management_user_page.student.columns.account_status"),
      cell: cells.AccountStatusCell,
      size: 150,
    },
    {
      id: "date_of_birth",
      accessorKey: "date_of_birth",
      header: t("management_user_page.student.columns.birthday"),
      label: t("management_user_page.student.columns.birthday"),
      cell: cells.UserBirthdayCell,
      size: 120,
    },
    {
      id: "gender",
      accessorKey: "gender",
      header: t("management_user_page.student.columns.gender"),
      label: t("management_user_page.student.columns.gender"),
      cell: cells.UserGenderCell,
      size: 100,
    },
    {
      id: "identity_card",
      accessorKey: "identity_card",
      header: t("management_user_page.student.columns.cccd"),
      label: t("management_user_page.student.columns.cccd"),
      cell: cells.CccdNumberCell,
      size: 120,
    },
    {
      id: "phone",
      accessorKey: "phone",
      header: t("management_user_page.student.columns.phone"),
      label: t("management_user_page.student.columns.phone"),
      cell: cells.UserPhoneCell,
      size: 120,
    },
    {
      id: "email",
      accessorKey: "email",
      header: t("management_user_page.student.columns.email"),
      label: t("management_user_page.student.columns.email"),
      cell: cells.UserEmailCell,
      size: 200,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("management_user_page.student.columns.student_code"),
      label: t("management_user_page.student.columns.student_code"),
      cell: cells.StudentCodeCell,
      size: 120,
    },
    {
      id: "ministry_id",
      accessorKey: "ministry_id",
      header: t("management_user_page.student.columns.ministry_id"),
      label: t("management_user_page.student.columns.ministry_id"),
      cell: cells.MinistryIdCell,
      size: 150,
    },
    {
      id: "address",
      accessorKey: "address",
      header: t("management_user_page.student.columns.address"),
      label: t("management_user_page.student.columns.address"),
      cell: cells.UserAddressCell,
      size: 200,
    },
    {
      id: "ward",
      accessorKey: "ward",
      header: "Phường cư trú",
      label: "Phường cư trú",
      cell: cells.WardCell,
      size: 150,
    },
    {
      id: "province",
      accessorKey: "province",
      header: "Tỉnh/Thành phố",
      label: "Tỉnh/Thành phố",
      cell: cells.ProvinceCell,
      size: 150,
    },
    {
      id: "guardian_name",
      accessorKey: "guardian_name",
      header: t("management_user_page.student.columns.guardian_name"),
      label: t("management_user_page.student.columns.guardian_name"),
      cell: cells.GuardianNameCell,
      size: 150,
    },
    {
      id: "guardian_phone",
      accessorKey: "guardian_phone",
      header: t("management_user_page.student.columns.guardian_phone"),
      label: t("management_user_page.student.columns.guardian_phone"),
      cell: cells.GuardianPhoneCell,
      size: 120,
    },
    {
      id: "notes",
      accessorKey: "notes",
      header: t("management_user_page.student.columns.notes"),
      label: t("management_user_page.student.columns.notes"),
      cell: cells.NotesCell,
      size: 200,
    },
    {
      id: "total_credits_earned",
      accessorKey: "total_credits_earned",
      header: t("management_user_page.student.columns.credits_earned"),
      label: t("management_user_page.student.columns.credits_earned"),
      cell: cells.CreditsEarnedCell,
      size: 100,
    },
    {
      id: "total_credits_required",
      accessorKey: "total_credits_required",
      header: t("management_user_page.student.columns.credits_required"),
      label: t("management_user_page.student.columns.credits_required"),
      cell: cells.CreditsRequiredCell,
      size: 100,
    },
    {
      id: "academic_status",
      accessorKey: "academic_status",
      header: t("management_user_page.student.columns.academic_status"),
      label: t("management_user_page.student.columns.academic_status"),
      cell: cells.AcademicStatusCell,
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
