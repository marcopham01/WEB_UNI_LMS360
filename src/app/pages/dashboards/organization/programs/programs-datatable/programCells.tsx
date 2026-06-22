import { Row, Getter, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";

// Local Imports
import clsx from "clsx";
import { TrainingProgram } from "./programTypes";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

// ----------------------------------------------------------------------

export function ProgramNameCell({
  getValue,
}: {
  row: Row<TrainingProgram>;
  getValue: Getter<any>;
}) {
  const value = getValue();
  console.log("ProgramNameCell value:", value);

  return (
    <div className="flex max-w-xs items-center space-x-3 2xl:max-w-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium transition-colors">{value}</p>
      </div>
    </div>
  );
}

export function StatusCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const val = getValue();
  const isActive = val === true || val === "true" || val === "active";

  return (
    <div className="flex items-center">
      <span
        className={clsx(
          "inline-flex items-center rounded-full text-xs font-medium",
          isActive ? "text-green-500" : "text-red-500",
        )}
      >
        {isActive
          ? t("programs_page.status.active")
          : t("programs_page.status.inactive")}
      </span>
    </div>
  );
}

export function DescriptionCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const description = getValue();

  if (!description) {
    return (
      <span className="text-gray-500 italic">
        {t("programs_page.empty.no_data")}
      </span>
    );
  }

  return (
    <div className="max-w-xs">
      <p className="truncate" title={description}>
        {description}
      </p>
    </div>
  );
}

export function SttCell({ row }: { row: Row<TrainingProgram> }) {
  return <span>{row.index + 1}</span>;
}

export function FacultyNameCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const facultyName = getValue();

  if (!facultyName) {
    return (
      <span className="text-gray-500 italic">
        {t("programs_page.empty.no_data")}
      </span>
    );
  }

  return (
    <div className="max-w-xs">
      <p className="truncate" title={facultyName}>
        {facultyName}
      </p>
    </div>
  );
}

export function MajorNameCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const majorName = getValue();

  if (!majorName) {
    return (
      <span className="text-gray-500 italic">
        {t("programs_page.empty.no_data")}
      </span>
    );
  }

  return (
    <div className="max-w-xs">
      <p className="truncate" title={majorName}>
        {majorName}
      </p>
    </div>
  );
}

export function CreditsCell({ getValue }: { getValue: Getter<any> }) {
  const credits = getValue();
  return (
    <span>
      {credits} {credits ? "tín chỉ" : ""}
    </span>
  );
}

export function DurationCell({ getValue }: { getValue: Getter<any> }) {
  const duration = getValue();
  return (
    <span>
      {duration} {duration ? "năm" : ""}
    </span>
  );
}

export function UpdatedAtDateCell({ getValue }: { getValue: Getter<any> }) {
  const dateValue = getValue();

  if (!dateValue) {
    return <span className="text-gray-500 italic">-</span>;
  }

  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) {
      return <span className="text-gray-500 italic">-</span>;
    }

    return <span>{date.toLocaleDateString("vi-VN")}</span>;
  } catch (error) {
    return <span className="text-gray-500 italic">-</span>;
  }
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<TrainingProgram>;
  table: Table<TrainingProgram>;
}) {
  return <RowActionsCell row={row} table={table} />;
}
