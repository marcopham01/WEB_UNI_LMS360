import { CellContext } from "@tanstack/react-table";
import {
  EyeIcon,
  PencilSquareIcon,
  LockClosedIcon,
  LockOpenIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { Student } from "@/apis";
import { Button } from "@/components/ui";
import { Checkbox } from "@/components/ui/Form";
import { AccountStudent } from "./index";
import { useTranslation } from "react-i18next";
import EditIcon from "@/assets/icons/EditIcon";
import { RowActionsMenu } from "@/components/shared/table/RowActionsMenu";

// ----------------------------------------------------------------------

export const SttCell = ({ row }: CellContext<Student, unknown>) => {
  return (
    <div className="text-center text-sm text-gray-900 dark:text-gray-100">
      {row.index + 1}
    </div>
  );
};

export const BlockLoginCell = ({
  row,
  table,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  const isLocked = student.is_locked || false;
  const meta = table.options.meta as any;

  return (
    <div className="flex justify-center">
      <Checkbox
        checked={isLocked}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          meta?.lockToggle?.(row, event.target.checked);
        }}
        className="text-red-600"
      />
    </div>
  );
};

export const ResetPasswordCell = ({
  row,
  table,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  const meta = table.options.meta as any;

  return (
    <div className="flex justify-center">
      <Button
        onClick={() => {
          meta?.resetPassword?.(row);
        }}
        className="p-1 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
        title="Đặt lại mật khẩu"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      </Button>
    </div>
  );
};

export const UsernameCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.username || "---"}
    </div>
  );
};

export const FullNameCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="font-medium text-gray-900 dark:text-gray-100">
      {student.fullname || "---"}
    </div>
  );
};

export const BirthdayCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.date_of_birth
        ? new Date(student.date_of_birth).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
};

export const CccdCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.identity_card || "---"}
    </div>
  );
};

export const PhoneCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.phone || "---"}
    </div>
  );
};

export const EmailCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.email || "---"}
    </div>
  );
};

export const StudentIdCell = ({
  row,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.code || "---"}
    </div>
  );
};

export const AcademicYearCell = ({
  row,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.academic_year_name || "---"}
    </div>
  );
};

export const NominalClassCell = ({
  row,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.nominal_class_name || "---"}
    </div>
  );
};

export const TrainingProgramCell = ({
  row,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.training_program_name || "---"}
    </div>
  );
};

export const MajorCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.major_name || "---"}
    </div>
  );
};

export const FacultyCell = ({ row }: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.faculty_name || "---"}
    </div>
  );
};

export const AccountStatusCell = ({
  row,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  const isActive = student.status === "active";

  return (
    <div className="text-sm">
      <span
        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
          isActive
            ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
            : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
        }`}
      >
        {isActive ? "Đang hoạt động" : "Tạm ngưng"}
      </span>
    </div>
  );
};

export const ViewDetailCell = ({
  row,
  table,
}: CellContext<AccountStudent, unknown>) => {
  const student = row.original;
  const meta = table.options.meta as any;

  return (
    <button
      onClick={() => meta?.viewRow?.(row)}
      className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
    >
      Xem
    </button>
  );
};

export const EditActionCell = ({
  row,
  table,
}: CellContext<AccountStudent, unknown>) => {
  const { t } = useTranslation();
  const handleEdit = () => {
    table.options.meta?.editRow?.(row);
  };

  return (
    <Button
      onClick={handleEdit}
      className="rounded !bg-none p-1 transition-colors hover:text-gray-800"
      title={t("train_ops.nominal_class.actions.edit_title")}
    >
      <EditIcon />
    </Button>
  );
};

export const ActionsCell = ({
  row,
  table,
}: CellContext<AccountStudent, unknown>) => {
  const meta = table.options.meta as any;
  const isLocked = row.original.is_locked || false;

  return (
    <RowActionsMenu
      actions={[
        {
          label: "Xem chi tiết",
          icon: EyeIcon,
          onClick: () => meta?.viewRow?.(row),
        },
        {
          label: "Chỉnh sửa",
          icon: PencilSquareIcon,
          onClick: () => meta?.editRow?.(row),
        },
        {
          label: isLocked ? "Mở khóa đăng nhập" : "Khóa đăng nhập",
          icon: isLocked ? LockOpenIcon : LockClosedIcon,
          onClick: () => meta?.lockToggle?.(row, !isLocked),
        },
        {
          label: "Đặt lại mật khẩu",
          icon: ArrowPathIcon,
          onClick: () => meta?.resetPassword?.(row),
        },
      ]}
    />
  );
};
