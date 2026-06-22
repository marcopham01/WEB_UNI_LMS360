import { CellContext, Row, Table } from "@tanstack/react-table";
import { Student } from "@/apis";
import { useFormatDate } from "@/utils/formatDate";
import { useTranslation } from "react-i18next";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

// ================================
// CELL COMPONENTS
// ================================

export function SttCell({ row }: CellContext<Student, unknown>) {
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {row.index + 1}
    </div>
  );
}

export function StudentNameCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.fullname || "---"}
    </div>
  );
}

export function AccountStatusCell({ row }: CellContext<Student, unknown>) {
  const { t } = useTranslation();
  const student = row.original;
  const hasAccount = student.email && student.email !== "";

  return (
    <div className="text-sm">
      {hasAccount ? (
        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
          {t("common.account_granted")}
        </span>
      ) : (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-900 dark:text-gray-200">
          {t("common.account_not_granted")}
        </span>
      )}
    </div>
  );
}

export function UserBirthdayCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  const formatDate = useFormatDate();
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.date_of_birth ? formatDate(student.date_of_birth) : "---"}
    </div>
  );
}

export function UserGenderCell({ row }: CellContext<Student, unknown>) {
  const { t } = useTranslation();
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.gender === "male"
        ? t("common.male")
        : student.gender === "female"
          ? t("common.female")
          : "---"}
    </div>
  );
}

export function CccdNumberCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.identity_card || "---"}
    </div>
  );
}

export function UserPhoneCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.phone || "---"}
    </div>
  );
}

export function UserEmailCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.email || "---"}
    </div>
  );
}

export function StudentCodeCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.code || "---"}
    </div>
  );
}

export function MinistryIdCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.ministry_id || "---"}
    </div>
  );
}

export function UserAddressCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.address || "---"}
    </div>
  );
}

export function WardCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.address || "---"}
    </div>
  );
}

export function ProvinceCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.address || "---"}
    </div>
  );
}

export function GuardianNameCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.guardian_name || "---"}
    </div>
  );
}

export function GuardianPhoneCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.guardian_phone || "---"}
    </div>
  );
}

export function NotesCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.notes || "---"}
    </div>
  );
}

export function CreditsEarnedCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.total_credits_earned || 0}
    </div>
  );
}

export function CreditsRequiredCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.total_credits_required || 0}
    </div>
  );
}

export function AcademicStatusCell({ row }: CellContext<Student, unknown>) {
  const { t } = useTranslation();
  const student = row.original;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "graduated":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "suspended":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "dropped_out":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "transferred_out":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "transferred_in":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return t("common.studying");
      case "graduated":
        return t("common.graduated");
      case "suspended":
        return t("common.suspended");
      case "dropped_out":
        return t("common.dropped");
      case "transferred_out":
        return "Chuyển đi";
      case "transferred_in":
        return "Chuyển đến";
      default:
        return "---";
    }
  };

  return (
    <div className="text-sm">
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(student.academic_status || "")}`}
      >
        {getStatusText(student.academic_status || "")}
      </span>
    </div>
  );
}

// Actions Cell — single collapsed "..." menu (Chi tiết / Sửa / Xóa)
export function ActionsCell({
  row,
  table,
}: {
  row: Row<Student>;
  table: Table<Student>;
}) {
  return <RowActionsCell row={row} table={table} />;
}
