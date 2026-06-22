import { Row, Getter, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Major } from "./majorTypes";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

export function NameCell({
  getValue,
}: {
  row: Row<Major>;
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

export function StatusCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const status = String(getValue() ?? "");
  const isActive = status === "active";

  return (
    <div className="flex items-center justify-center">
      <span
        className={`inline-flex items-center rounded-full text-xs font-medium ${
          isActive ? "text-green-500" : "text-red-500"
        }`}
      >
        {isActive
          ? t("majors_page.status.active")
          : t("majors_page.status.inactive")}
      </span>
    </div>
  );
}

export function SttCell({ row }: { row: Row<Major> }) {
  return <span>{row.index + 1}</span>;
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<Major>;
  table: Table<Major>;
}) {
  return <RowActionsCell row={row} table={table} />;
}
