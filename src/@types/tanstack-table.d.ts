import { Row, RowData } from "@tanstack/react-table";
import { Dispatch, SetStateAction } from "react";
import { TableSettings } from "@/components/shared/table/TableSettings";
import { ItemViewType } from "@/components/shared/table/ItemViewTypeSelect";
declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    deleteRow?: (row: Row<TData>) => Promise<boolean> | void;
    deleteRows?: (rows: Row<TData>[]) => Promise<boolean> | void;
    editRow?: (row: Row<TData>) => void;
    viewRow?: (row: Row<TData>) => void;
    lockToggle?: (row: Row<TData>, isLocked: boolean) => void;
    resetPassword?: (row: Row<TData>) => void;
    confirmDeleteRow?: (row: Row<TData>) => void;
    updateData?: (rowIndex: number, columnId: string, value: unknown) => void;
    setTableSettings?: Dispatch<SetStateAction<TableSettings>>;
    setToolbarFilters?: Dispatch<SetStateAction<string[] | undefined>>;
    setViewType?: Dispatch<SetStateAction<ItemViewType>>;
  }

  interface TableState {
    tableSettings?: TableSettings;
    toolbarFilters?: string[];
    viewType?: ItemViewType;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnDefBase<TData extends RowData, TValue = unknown> {
    isHiddenColumn?: boolean;
    label?: string;
    filterColumn?: string;
    options?: any[];
  }
}
