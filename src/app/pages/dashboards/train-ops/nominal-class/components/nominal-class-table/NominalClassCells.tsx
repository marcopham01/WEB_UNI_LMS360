import { CellContext, Row, Table } from "@tanstack/react-table";
import { NominalClassType } from "../../type";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";
import clsx from "clsx";

// STT Cell
export const SttCell = ({ row }: CellContext<NominalClassType, unknown>) => {
  return <span className="text-sm">{row.index + 1}</span>;
};

// Code Cell
export const CodeCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm font-medium text-gray-900">{value}</span>;
};

// Title Cell
export const TitleCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return (
    <div className="max-w-xs">
      <span className="line-clamp-2 text-sm text-gray-900">{value}</span>
    </div>
  );
};

// Academic Year Cell
export const AcademicYearCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Course Code Cell
export const CourseCodeCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Training Years Cell
export const TrainingYearsCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as number;
  return (
    <span className="text-sm text-gray-900">{value ? `${value} năm` : ""}</span>
  );
};

// Program Name Cell
export const ProgramNameCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return (
    <div className="max-w-xs">
      <span className="line-clamp-2 text-sm text-gray-900">{value}</span>
    </div>
  );
};

// Program Type Cell
export const ProgramTypeCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  const getTypeLabel = (type: string) => {
    switch (type) {
      case "regular":
        return "Đại trà";
      case "advanced":
        return "Tiên tiến";
      case "high_quality":
        return "Chất lượng cao";
      default:
        return type;
    }
  };

  return <span className="text-sm text-gray-900">{getTypeLabel(value)}</span>;
};

// Training Structure Cell
export const TrainingStructureCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  const getStructureLabel = (structure: string) => {
    switch (structure) {
      case "credit":
        return "Tín chỉ";
      case "course":
        return "Niên chế";
      default:
        return structure;
    }
  };

  return (
    <span className="text-sm text-gray-900">{getStructureLabel(value)}</span>
  );
};

// Training Level Cell
export const TrainingLevelCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  const getLevelLabel = (level: string) => {
    switch (level) {
      case "university":
        return "Đại học";
      case "college":
        return "Cao đẳng";
      case "graduate":
        return "Sau đại học";
      default:
        return level;
    }
  };

  return <span className="text-sm text-gray-900">{getLevelLabel(value)}</span>;
};

// Training System Cell
export const TrainingSystemCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  const getSystemLabel = (system: string) => {
    switch (system) {
      case "formal":
        return "Chính quy";
      case "informal":
        return "Không chính quy";
      default:
        return system;
    }
  };

  return <span className="text-sm text-gray-900">{getSystemLabel(value)}</span>;
};

// Degree Cell
export const DegreeCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Training Method Cell
export const TrainingMethodCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  const getMethodLabel = (method: string) => {
    switch (method) {
      case "fulltime":
        return "Tập trung";
      case "parttime":
        return "Không tập trung";
      case "blended":
        return "Kết hợp";
      default:
        return method;
    }
  };

  return <span className="text-sm text-gray-900">{getMethodLabel(value)}</span>;
};

// Major Name Cell
export const MajorNameCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return (
    <div className="max-w-xs">
      <span className="line-clamp-2 text-sm text-gray-900">{value}</span>
    </div>
  );
};

// Faculty Name Cell
export const FacultyNameCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return (
    <div className="max-w-xs">
      <span className="line-clamp-2 text-sm text-gray-900">{value}</span>
    </div>
  );
};

// Homeroom Lecturer Cell
export const HomeroomLecturerCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Enrollment Cell
export const EnrollmentCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as number;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Status Cell
export const StatusCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  const isActive = value === "active";

  return (
    <span
      className={clsx(
        "inline-flex rounded-full px-2 py-1 text-xs font-medium",
        isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800",
      )}
    >
      {isActive ? "Đang hoạt động" : "Dừng hoạt động"}
    </span>
  );
};

// Created At Cell
export const CreatedAtCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Updated At Cell
export const UpdatedAtCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Updated By Cell
export const UpdatedByCell = ({
  getValue,
}: CellContext<NominalClassType, unknown>) => {
  const value = getValue() as string;
  return <span className="text-sm text-gray-900">{value}</span>;
};

// Actions Cell — single collapsed "..." menu (Chi tiết / Sửa / Xóa)
export const ActionsCell = ({
  row,
  table,
}: {
  row: Row<NominalClassType>;
  table: Table<NominalClassType>;
}) => {
  return <RowActionsCell row={row} table={table} />;
};
