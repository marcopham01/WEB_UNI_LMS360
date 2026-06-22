import { useCallback, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  ColumnDef,
} from "@tanstack/react-table";
import clsx from "clsx";
import { Table, Card, THead, TBody, Th, Tr, Td, Button } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { PaginationSection } from "@/components/shared/table/PaginationSection";
import { ConfirmModal, ConfirmMessages } from "@/components/shared/ConfirmModal";
import type { CreditTransfer } from "@/apis/modules/credit_transfers";
import DeleteIcon from "@/assets/icons/DeleteIcon";
import { useFormatDate } from "@/utils/formatDate";

interface Props {
  data: CreditTransfer[];
  toolbar?: ReactNode;
  onDelete: (id: number) => Promise<boolean>;
}

function DeleteCell({
  row,
  onDelete,
}: {
  row: { original: CreditTransfer };
  onDelete: (id: number) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<"pending" | "success" | "error">("pending");

  const messages: ConfirmMessages = {
    pending: {
      title: t("academic_ops.credit_transfers.delete_confirm.title", "Xóa công nhận tín chỉ"),
      description: t("academic_ops.credit_transfers.delete_confirm.description", "Bạn có chắc muốn xóa mục này?"),
      actionText: t("academic_ops.common.confirm", "Xác nhận"),
    },
    success: {
      title: t("academic_ops.common.delete_success", "Xóa thành công"),
      description: "",
      actionText: t("academic_ops.common.close", "Đóng"),
    },
    error: {
      title: t("academic_ops.common.delete_error", "Xóa thất bại"),
      description: "",
      actionText: t("academic_ops.common.close", "Đóng"),
    },
    cancelText: t("academic_ops.common.cancel", "Hủy"),
  };

  const handleDelete = useCallback(async () => {
    setLoading(true);
    try {
      const ok = await onDelete(row.original.id);
      setState(ok ? "success" : "error");
    } catch {
      setState("error");
    } finally {
      setLoading(false);
    }
  }, [row.original.id, onDelete]);

  return (
    <>
      <Button
        onClick={() => { setOpen(true); setState("pending"); }}
        className="text-primary-600 rounded !bg-transparent p-1 transition-colors hover:text-red-800"
        title={t("academic_ops.common.delete", "Xóa")}
      >
        <DeleteIcon fill="#AD0119" />
      </Button>
      <ConfirmModal
        show={open}
        onClose={() => setOpen(false)}
        messages={messages}
        onOk={handleDelete}
        confirmLoading={loading}
        state={state}
      />
    </>
  );
}

export default function CreditTransfersTable({ data, toolbar, onDelete }: Props) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns: ColumnDef<CreditTransfer>[] = [
    {
      id: "stt",
      header: t("academic_ops.credit_transfers.columns.stt", "STT"),
      cell: ({ row }) => <span>{row.index + 1}</span>,
      size: 60,
    },
    {
      id: "subject_name",
      accessorKey: "subject_name",
      header: t("academic_ops.credit_transfers.columns.subject", "Môn học"),
      size: 200,
    },
    {
      id: "source_desc",
      accessorKey: "source_desc",
      header: t("academic_ops.credit_transfers.columns.source_desc", "Nguồn công nhận"),
      size: 180,
    },
    {
      id: "credits_recognized",
      accessorKey: "credits_recognized",
      header: t("academic_ops.credit_transfers.columns.credits", "Số tín chỉ"),
      size: 100,
    },
    {
      id: "decision_no",
      accessorKey: "decision_no",
      header: t("academic_ops.credit_transfers.columns.decision_no", "Số quyết định"),
      size: 150,
    },
    {
      id: "note",
      accessorKey: "note",
      header: t("academic_ops.credit_transfers.columns.note", "Ghi chú"),
      size: 160,
    },
    {
      id: "created_at",
      accessorKey: "created_at",
      header: t("academic_ops.credit_transfers.columns.created_at", "Ngày tạo"),
      cell: ({ getValue }) => <span>{formatDate(getValue<string>())}</span>,
      size: 120,
    },
    {
      id: "delete_action",
      header: t("academic_ops.common.columns.delete", "Xóa"),
      cell: ({ row }) => <DeleteCell row={row} onDelete={onDelete} />,
      enableSorting: false,
      size: 60,
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <Card className="dark:border-dark-600 dark:bg-dark-800 relative flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
      {toolbar && (
        <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
          {toolbar}
        </div>
      )}
      <div className="min-w-full overflow-x-auto">
        <Table hoverable className="relative w-full text-left">
          <THead>
            {table.getHeaderGroups().map((hg) => (
              <Tr key={hg.id}>
                {hg.headers.map((header) => (
                  <Th
                    key={header.id}
                    className="text-gray-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </Th>
                ))}
              </Tr>
            ))}
          </THead>
          <TBody>
            {table.getRowModel().rows.length === 0 ? (
              <Tr>
                <Td
                  colSpan={columns.length}
                  className="dark:text-dark-300 px-4 py-12 text-center text-sm text-gray-500"
                >
                  <EmptyState
                    text={t(
                      "academic_ops.credit_transfers.empty",
                      "Chưa có công nhận tín chỉ nào",
                    )}
                  />
                </Td>
              </Tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <Tr
                  key={row.id}
                  className={clsx(
                    "dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50",
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <Td
                      key={cell.id}
                      className="dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Td>
                  ))}
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      </div>
      {!!table.getCoreRowModel().rows.length && (
        <div className="px-4 pb-4 pt-4 sm:px-5">
          <PaginationSection table={table} />
        </div>
      )}
    </Card>
  );
}
