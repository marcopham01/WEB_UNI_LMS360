// Import Dependencies
import { EnvelopeIcon } from "@heroicons/react/20/solid";
import { Row, Getter, Table } from "@tanstack/react-table";

// Local Imports
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useFormatDate } from "@/utils/formatDate";
import { facultyStatusOptions, type Faculty } from "./facultyTypes";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

// ----------------------------------------------------------------------

export function FacultyNameCell({
  getValue,
}: {
  row: Row<Faculty>;
  getValue: Getter<any>;
}) {
  return (
    <div className="flex max-w-xs items-center space-x-3 2xl:max-w-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium transition-colors">{getValue()}</p>
      </div>
    </div>
  );
}

export function ContactCell({
  row,
}: {
  row: Row<Faculty>;
  getValue: Getter<any>;
}) {
  return (
    <div className="flex flex-col space-y-1">
      {row.original.email && (
        <div className="flex items-center space-x-1">
          <EnvelopeIcon className="size-4" />
          <span className="text-sm">{row.original.email}</span>
        </div>
      )}
      {row.original.phone && (
        <div className="flex items-center space-x-1">
          <span className="text-sm">{row.original.phone}</span>
        </div>
      )}
    </div>
  );
}

export function EstablishedDateCell({ getValue }: { getValue: Getter<any> }) {
  const formatDate = useFormatDate();
  const dateValue = getValue();
  const formattedDate = formatDate(dateValue);

  return <span>{formattedDate}</span>;
}

export function UpdatedAtDateCell({ getValue }: { getValue: Getter<any> }) {
  const formatDate = useFormatDate();
  const dateValue = getValue();
  const formattedDate = formatDate(dateValue);

  return <span>{formattedDate}</span>;
}

export function StatusCell({ getValue }: { getValue: Getter<any> }) {
  const val = getValue();
  const isActive = val === true || val === "true";
  const option = facultyStatusOptions.find(
    (item) => item.value === String(isActive),
  );
  const { t } = useTranslation();

  return (
    <div className="flex items-center">
      <span
        className={clsx(
          "inline-flex items-center rounded-full text-xs font-medium",
          isActive ? "text-green-500" : "",
        )}
      >
        {option ? t(option.label) : ""}
      </span>
    </div>
  );
}

export function DescriptionCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const description = getValue();

  if (!description) {
    return (
      <span className="italic">{t("faculties_page.description_empty")}</span>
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

export function ActionsCell({
  row,
  table,
}: {
  row: Row<Faculty>;
  table: Table<Faculty>;
}) {
  return <RowActionsCell row={row} table={table} />;
}

export function SttCell({ row }: { row: Row<Faculty> }) {
  return <span>{row.index + 1}</span>;
}

export function DeanNameCell({
  row,
  table,
}: {
  row: Row<Faculty>;
  table: Table<Faculty>;
}) {
  const { t } = useTranslation();
  const deanUserId = row.original.dean_user_id;

  // Get lecturers data from table meta
  const lecturersData = table.options.meta?.lecturersData || [];

  if (!deanUserId) {
    return (
      <span className="text-gray-500 italic">
        {t("faculties_page.no_dean", { defaultValue: "Chưa có" })}
      </span>
    );
  }

  const dean = lecturersData.find(
    (lecturer: any) => String(lecturer.id) === String(deanUserId),
  );

  return (
    <span className="font-medium">
      {dean?.user_fullname ||
        t("faculties_page.unknown_dean", { defaultValue: "Không xác định" })}
    </span>
  );
}
