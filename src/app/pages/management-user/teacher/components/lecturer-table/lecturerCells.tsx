import { CellContext, Row, Table } from "@tanstack/react-table";
import { Lecturer } from "@/apis";
import { Button } from "@/components/ui";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

// ----------------------------------------------------------------------

export function SttCell({ row }: CellContext<Lecturer, unknown>) {
  return (
    <div className="text-center text-sm text-gray-900 dark:text-gray-100">
      {row.index + 1}
    </div>
  );
}

export function LecturerNameCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="font-medium text-gray-900 dark:text-gray-100">
      {lecturer.user_fullname || "---"}
    </div>
  );
}

export function UserEmailCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.user_email || "---"}
    </div>
  );
}

export function AccountStatusCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  const hasAccount = !!lecturer.user_email;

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

export function EmployeeCodeCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.employee_code || "---"}
    </div>
  );
}

export function UserPhoneCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.user_phone || "---"}
    </div>
  );
}

export function UserBirthdayCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.user_birthday
        ? new Date(lecturer.user_birthday).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function UserGenderCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  const getGenderText = (gender: string) => {
    switch (gender) {
      case "M":
      case "male":
        return "Nam";
      case "F":
      case "female":
        return "Nữ";
      default:
        return "---";
    }
  };

  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {getGenderText(lecturer.user_gender)}
    </div>
  );
}

export function UserAddressCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.user_address || "---"}
    </div>
  );
}

export function FacultyNameCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.faculty_name || "---"}
    </div>
  );
}

export function MajorNameCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.major_name || "---"}
    </div>
  );
}

export function PositionCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.position || "---"}
    </div>
  );
}

export function AcademicTitleCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  const getTitleText = (title: string) => {
    switch (title) {
      case "cn":
        return "Cử nhân";
      case "thac_si":
        return "Thạc sĩ";
      case "tien_si":
        return "Tiến sĩ";
      case "pho_giao_su":
        return "Phó Giáo sư";
      case "giao_su":
        return "Giáo sư";
      default:
        return title || "---";
    }
  };

  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {getTitleText(lecturer.academic_title)}
    </div>
  );
}

export function AcademicDegreeCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  const getDegreeText = (degree: string) => {
    switch (degree) {
      case "cn":
        return "Cử nhân";
      case "thac_si":
        return "Thạc sĩ";
      case "tien_si":
        return "Tiến sĩ";
      default:
        return degree || "---";
    }
  };

  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {getDegreeText(lecturer.academic_degree)}
    </div>
  );
}

export function EmploymentTypeCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  const getTypeText = (type: string) => {
    switch (type) {
      case "chinh_thuc":
        return "Chính thức";
      case "hop_dong":
        return "Hợp đồng";
      case "thoi_vu":
        return "Thời vụ";
      default:
        return type || "---";
    }
  };

  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {getTypeText(lecturer.employment_type)}
    </div>
  );
}

export function SpecializationCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.specialization || "---"}
    </div>
  );
}

export function HireDateCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.hire_date
        ? new Date(lecturer.hire_date).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function TeachingExperienceCell({
  row,
}: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.teaching_experience
        ? `${lecturer.teaching_experience} năm`
        : "---"}
    </div>
  );
}

export function CertificatesCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.certificates || "---"}
    </div>
  );
}

export function NotesCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.notes || "---"}
    </div>
  );
}

export function StatusCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  const isActive = lecturer.status === "active";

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

export function CreatedAtCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.created_at
        ? new Date(lecturer.created_at).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function UpdatedAtCell({ row }: CellContext<Lecturer, unknown>) {
  const lecturer = row.original;
  return (
    <div className="text-sm text-gray-900 dark:text-gray-100">
      {lecturer.updated_at
        ? new Date(lecturer.updated_at).toLocaleDateString("vi-VN")
        : "---"}
    </div>
  );
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<Lecturer>;
  table: Table<Lecturer>;
}) {
  return <RowActionsCell row={row} table={table} />;
}
