import { CellContext, Row, Table } from "@tanstack/react-table";
import { Student } from "@/apis/modules/students";
import { Button } from "@/components/ui";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

// ----------------------------------------------------------------------

export function SttCell({ row }: CellContext<Student, unknown>) {
  return (
    <div className="text-center text-sm text-gray-900 dark:text-gray-100">
      {row.index + 1}
    </div>
  );
}

export function StudentNameCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="font-medium text-gray-900 dark:text-gray-100">
      {student.fullname || "---"}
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

export function AccountStatusCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  const hasAccount = !!student.email;

  return (
    <div className="text-sm">
      {hasAccount ? (
        <span className="text-green-600 dark:text-green-400">
          Đã cấp tài khoản
        </span>
      ) : (
        <div className="space-y-1">
          <span className="text-red-600 dark:text-red-400">
            Chưa cấp tài khoản!
          </span>
          <Button color="error" size="sm">
            Cấp tài khoản ngay
          </Button>
        </div>
      )}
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

export function UserPhoneCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.phone || "---"}
    </div>
  );
}

export function UserBirthdayCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.date_of_birth
        ? new Date(student.date_of_birth).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function UserGenderCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  const getGenderText = (gender: string) => {
    switch (gender) {
      case "M":
      case "male":
        return "Nam";
      case "F":
      case "female":
        return "Nữ";
      case "other":
        return "Khác";
      default:
        return "---";
    }
  };

  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {getGenderText(student.gender)}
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

export function FacultyNameCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.faculty_name || "---"}
    </div>
  );
}

export function MajorNameCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.major_name || "---"}
    </div>
  );
}

export function NominalClassCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.nominal_class_name || "---"}
    </div>
  );
}

export function AcademicStatusCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Đang học";
      case "suspended":
        return "Tạm nghỉ";
      case "graduated":
        return "Đã tốt nghiệp";
      case "dropped_out":
        return "Thôi học";
      case "transferred_out":
        return "Chuyển đi";
      case "transferred_in":
        return "Chuyển đến";
      default:
        return status || "---";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "suspended":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "graduated":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "dropped_out":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      case "transferred_out":
      case "transferred_in":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  return (
    <div className="text-sm">
      <span
        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(
          student.academic_status,
        )}`}
      >
        {getStatusText(student.academic_status)}
      </span>
    </div>
  );
}

export function StudentTypeCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  const getTypeText = (type: string) => {
    switch (type) {
      case "regular":
        return "Chính quy";
      case "international":
        return "Quốc tế";
      case "exchange":
        return "Trao đổi";
      case "part_time":
        return "Bán thời gian";
      case "distance":
        return "Từ xa";
      default:
        return type || "---";
    }
  };

  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {getTypeText(student.student_type)}
    </div>
  );
}

export function EnrollmentDateCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.enrollment_date
        ? new Date(student.enrollment_date).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function ExpectedGraduationDateCell({
  row,
}: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.expected_graduation_date
        ? new Date(student.expected_graduation_date).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function GpaCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.gpa ? student.gpa.toFixed(2) : "---"}
    </div>
  );
}

export function CreditsEarnedCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.total_credits_earned || "---"}
    </div>
  );
}

export function CreditsRequiredCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.total_credits_required || "---"}
    </div>
  );
}

export function FatherNameCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.father_name || "---"}
    </div>
  );
}

export function FatherPhoneCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.father_phone || "---"}
    </div>
  );
}

export function MotherNameCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.mother_name || "---"}
    </div>
  );
}

export function MotherPhoneCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.mother_phone || "---"}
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

export function StatusCell({ row }: CellContext<Student, unknown>) {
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
        {isActive ? "Hoạt động" : "Không hoạt động"}
      </span>
    </div>
  );
}

export function CreatedAtCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.created_at
        ? new Date(student.created_at).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function UpdatedAtCell({ row }: CellContext<Student, unknown>) {
  const student = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {student.updated_at
        ? new Date(student.updated_at).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<Student>;
  table: Table<Student>;
}) {
  return <RowActionsCell row={row} table={table} />;
}
