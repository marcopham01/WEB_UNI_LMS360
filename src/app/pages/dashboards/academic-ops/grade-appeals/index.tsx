import { useState } from "react";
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
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Button, Table, Card, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { PaginationSection } from "@/components/shared/table/PaginationSection";
import {
  isActionsColumn,
  stickyActions,
} from "@/components/shared/table/stickyActions";
import PlusIcon from "@/assets/icons/PlusIcon";
import { gradeAppealsApi, type GradeAppeal } from "@/apis/modules/grade_appeals";
import { useFormatDate } from "@/utils/formatDate";
import SubmitAppealModal from "./components/SubmitAppealModal";
import ReviewAppealModal from "./components/ReviewAppealModal";

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "pending", label: "Chờ xử lý" },
  { value: "approved", label: "Đã chấp nhận" },
  { value: "rejected", label: "Đã từ chối" },
];

function StatusBadge({ status }: { status: GradeAppeal["status"] }) {
  const { t } = useTranslation();
  const map: Record<GradeAppeal["status"], { cls: string; label: string }> = {
    pending: {
      cls: "bg-yellow-100 text-yellow-700",
      label: t("academic_ops.grade_appeals.status.pending", "Chờ xử lý"),
    },
    approved: {
      cls: "bg-green-100 text-green-700",
      label: t("academic_ops.grade_appeals.status.approved", "Đã chấp nhận"),
    },
    rejected: {
      cls: "bg-red-100 text-red-700",
      label: t("academic_ops.grade_appeals.status.rejected", "Đã từ chối"),
    },
  };
  const config = map[status] ?? map.pending;
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        config.cls,
      )}
    >
      {config.label}
    </span>
  );
}

export function GradeAppealsPage() {
  const { t } = useTranslation();
  const formatDate = useFormatDate();

  const [statusFilter, setStatusFilter] = useState("");
  const [openSubmitModal, setOpenSubmitModal] = useState(false);
  const [openReviewModal, setOpenReviewModal] = useState(false);
  const [selectedAppeal, setSelectedAppeal] = useState<GradeAppeal | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);

  const {
    data: appealsRes,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["grade_appeals", statusFilter],
    queryFn: () => gradeAppealsApi.list(statusFilter ? { status: statusFilter } : {}),
  });

  const appeals: GradeAppeal[] = (appealsRes as any)?.data?.items ?? [];

  const handleReview = (appeal: GradeAppeal) => {
    setSelectedAppeal(appeal);
    setOpenReviewModal(true);
  };

  const columns: ColumnDef<GradeAppeal>[] = [
    {
      id: "stt",
      header: t("academic_ops.grade_appeals.columns.stt", "STT"),
      cell: ({ row }) => <span>{row.index + 1}</span>,
      size: 60,
    },
    {
      id: "student_name",
      accessorKey: "student_name",
      header: t("academic_ops.grade_appeals.columns.student", "Sinh viên"),
      size: 160,
    },
    {
      id: "subject_name",
      accessorKey: "subject_name",
      header: t("academic_ops.grade_appeals.columns.subject", "Môn học"),
      size: 180,
    },
    {
      id: "reason",
      accessorKey: "reason",
      header: t("academic_ops.grade_appeals.columns.reason", "Lý do phúc khảo"),
      size: 220,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("academic_ops.grade_appeals.columns.status", "Trạng thái"),
      cell: ({ getValue }) => <StatusBadge status={getValue<GradeAppeal["status"]>()} />,
      size: 130,
    },
    {
      id: "new_score",
      accessorKey: "new_score",
      header: t("academic_ops.grade_appeals.columns.new_score", "Điểm mới"),
      size: 100,
    },
    {
      id: "created_at",
      accessorKey: "created_at",
      header: t("academic_ops.grade_appeals.columns.created_at", "Ngày nộp"),
      cell: ({ getValue }) => <span>{formatDate(getValue<string>())}</span>,
      size: 120,
    },
    {
      id: "actions",
      header: t("academic_ops.grade_appeals.columns.actions", "Thao tác"),
      cell: ({ row }) =>
        row.original.status === "pending" ? (
          <UniButton
            variant="primary"
            className="!h-7 !px-3 !text-xs"
            onClick={() => handleReview(row.original)}
          >
            {t("academic_ops.grade_appeals.btn_review", "Xử lý")}
          </UniButton>
        ) : null,
      enableSorting: false,
      size: 100,
    },
  ];

  const table = useReactTable({
    data: appeals,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title={t("academic_ops.grade_appeals.page.title", "Phúc khảo điểm")}
          subtitle={t("academic_ops.grade_appeals.page.subtitle", "Quản lý yêu cầu phúc khảo điểm của sinh viên")}
        />

        <div className="flex w-full flex-col gap-5">
          {/* Filters */}
          <FilterBar
            filters={
              <UniSelectForm
                placeholder={t("academic_ops.grade_appeals.filter.status", "Lọc theo trạng thái")}
                options={STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                value={statusFilter}
                onChange={(v) => setStatusFilter(v as string)}
                className="w-52 shrink-0"
              />
            }
          />

          {/* Table */}
          {isLoading && (
            <div className="flex h-40 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-red-600" />
            </div>
          )}

          {error && (
            <div className="flex h-40 items-center justify-center">
              <div className="text-center">
                <p className="mb-3 text-sm text-red-600">
                  {t("academic_ops.common.load_error", "Không thể tải dữ liệu")}
                </p>
                <Button color="info" onClick={() => refetch()}>
                  {t("academic_ops.common.retry", "Thử lại")}
                </Button>
              </div>
            </div>
          )}

          {!isLoading && !error && (
            <Card className="dark:border-dark-600 dark:bg-dark-800 relative flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
              <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
                <TableToolbar
                  actions={
                    <UniButton
                      variant="orange"
                      icon={<PlusIcon className="size-4" />}
                      onClick={() => setOpenSubmitModal(true)}
                    >
                      {t("academic_ops.grade_appeals.btn_submit", "Nộp phúc khảo")}
                    </UniButton>
                  }
                />
              </div>
              <div className="min-w-full overflow-x-auto">
                <Table hoverable className="relative w-full text-left">
                  <THead>
                    {table.getHeaderGroups().map((hg) => (
                      <Tr key={hg.id}>
                        {hg.headers.map((header) => (
                          <Th
                            key={header.id}
                            className={clsx(
                              "text-gray-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium",
                              isActionsColumn(header.column.id) &&
                                stickyActions.head,
                            )}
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
                            title={t(
                              "academic_ops.grade_appeals.empty",
                              "Chưa có phúc khảo nào",
                            )}
                            text={t(
                              "academic_ops.grade_appeals.empty_text",
                              "Chưa có yêu cầu phúc khảo điểm nào được gửi",
                            )}
                          />
                        </Td>
                      </Tr>
                    ) : (
                      table.getRowModel().rows.map((row) => (
                        <Tr
                          key={row.id}
                          className="dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <Td
                              key={cell.id}
                              className={clsx(
                                "dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900",
                                isActionsColumn(cell.column.id) &&
                                  stickyActions.cell,
                              )}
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
          )}
        </div>

        <SubmitAppealModal
          open={openSubmitModal}
          onClose={() => setOpenSubmitModal(false)}
        />

        <ReviewAppealModal
          open={openReviewModal}
          onClose={() => { setOpenReviewModal(false); setSelectedAppeal(null); }}
          appeal={selectedAppeal}
        />
      </div>
    </div>
  );
}

export default GradeAppealsPage;
