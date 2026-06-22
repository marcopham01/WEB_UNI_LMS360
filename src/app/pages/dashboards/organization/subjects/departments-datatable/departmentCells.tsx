// Import Dependencies
import { Row, Getter, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Department } from "./departmentTypes";
import { useFormatDate } from "@/utils/formatDate";

// Local Imports
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

// ----------------------------------------------------------------------

export function DepartmentNameCell({
  getValue,
}: {
  row: Row<Department>;
  getValue: Getter<any>;
}) {
  const { t } = useTranslation();
  const title = getValue();

  return (
    <div className="flex items-center">
      <div className="dark:text-dark-100 text-sm font-medium text-gray-900">
        {title || t("departments_page.no_data")}
      </div>
    </div>
  );
}

export function StatusCell({
  getValue,
}: {
  row: Row<Department>;
  getValue: Getter<any>;
}) {
  const { t } = useTranslation();
  const isActive = getValue();

  return (
    <span
      className={
        isActive
          ? "text-green-600 dark:text-green-400"
          : "text-primary-500 dark:text-primary-400"
      }
    >
      {isActive
        ? t("departments_page.status.active")
        : t("departments_page.status.inactive")}
    </span>
  );
}

export function DescriptionCell({
  getValue,
}: {
  row: Row<Department>;
  getValue: Getter<any>;
}) {
  const { t } = useTranslation();
  const description = getValue();

  return (
    <div className="dark:text-dark-300 max-w-xs truncate text-sm text-gray-500">
      {description || t("departments_page.no_data")}
    </div>
  );
}

export function SttCell({ row }: { row: Row<Department> }) {
  return (
    <div className="dark:text-dark-300 text-sm text-gray-500">
      {row.index + 1}
    </div>
  );
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<Department>;
  table: Table<Department>;
}) {
  return <RowActionsCell row={row} table={table} />;
}

export function HeadOfDepartmentCell({
  getValue,
  lecturers,
}: {
  row: Row<Department>;
  getValue: Getter<any>;
  lecturers: any[];
}) {
  const { t } = useTranslation();
  const headUserId = getValue();

  const lecturer = lecturers.find(
    (lect: any) => String(lect.id) === String(headUserId),
  );

  return (
    <div className="dark:text-dark-300 text-sm text-gray-500">
      {lecturer?.user_fullname || t("departments_page.no_data")}
    </div>
  );
}

export function UpdatedAtDateCell({ getValue }: { getValue: Getter<any> }) {
  const formatDate = useFormatDate();
  const dateValue = getValue();
  const formattedDate = formatDate(dateValue);

  return (
    <span className="dark:text-dark-300 text-sm text-gray-500">
      {formattedDate}
    </span>
  );
}
