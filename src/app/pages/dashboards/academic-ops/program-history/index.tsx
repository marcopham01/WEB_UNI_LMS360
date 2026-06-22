import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FilterBar } from "@/components/shared/FilterBar";
import { ArrowsRightLeftIcon, UserGroupIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  ColumnDef,
} from "@tanstack/react-table";
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Button, Table, Card, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { PaginationSection } from "@/components/shared/table/PaginationSection";
import PlusIcon from "@/assets/icons/PlusIcon";
import { programHistoryApi, type ProgramHistory } from "@/apis/modules/program_history";
import StudentApi from "@/apis/modules/students";
import type { Student } from "@/apis/modules/students";
import { useFormatDate } from "@/utils/formatDate";
import TransferProgramModal from "./components/TransferProgramModal";

export function ProgramHistoryPage() {
  const { t } = useTranslation();
  const formatDate = useFormatDate();

  const [selectedStudentId, setSelectedStudentId] = useState<number | "">("");
  const [studentSearch, setStudentSearch] = useState("");
  const [openTransferModal, setOpenTransferModal] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);

  const { data: studentsRes, isLoading: loadingStudents } = useQuery({
    queryKey: ["students_selector", studentSearch],
    queryFn: () => StudentApi.getStudents({ page_id: 1, per_page: -1, name: studentSearch }),
    staleTime: 2 * 60 * 1000,
  });

  const students: Student[] = studentsRes?.items ?? [];

  const {
    data: historyRes,
    isLoading: loadingHistory,
    error: historyError,
    refetch: refetchHistory,
  } = useQuery({
    queryKey: ["program_history", selectedStudentId],
    queryFn: () => programHistoryApi.list(selectedStudentId as number),
    enabled: !!selectedStudentId,
  });

  const history: ProgramHistory[] = (historyRes as any)?.data?.items ?? [];

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  const columns: ColumnDef<ProgramHistory>[] = [
    {
      id: "stt",
      header: t("academic_ops.program_history.columns.stt", "STT"),
      cell: ({ row }) => <span>{row.index + 1}</span>,
      size: 60,
    },
    {
      id: "from_program_name",
      accessorKey: "from_program_name",
      header: t("academic_ops.program_history.columns.from_program", "Ngành cũ"),
      size: 180,
    },
    {
      id: "to_program_name",
      accessorKey: "to_program_name",
      header: t("academic_ops.program_history.columns.to_program", "Ngành mới"),
      size: 180,
    },
    {
      id: "to_nominal_class_name",
      accessorKey: "to_nominal_class_name",
      header: t("academic_ops.program_history.columns.to_class", "Lớp danh nghĩa mới"),
      size: 160,
    },
    {
      id: "effective_date",
      accessorKey: "effective_date",
      header: t("academic_ops.program_history.columns.effective_date", "Ngày hiệu lực"),
      cell: ({ getValue }) => <span>{formatDate(getValue<string>())}</span>,
      size: 130,
    },
    {
      id: "decision_no",
      accessorKey: "decision_no",
      header: t("academic_ops.program_history.columns.decision_no", "Số quyết định"),
      size: 150,
    },
    {
      id: "reason",
      accessorKey: "reason",
      header: t("academic_ops.program_history.columns.reason", "Lý do"),
      size: 200,
    },
    {
      id: "created_at",
      accessorKey: "created_at",
      header: t("academic_ops.program_history.columns.created_at", "Ngày tạo"),
      cell: ({ getValue }) => <span>{formatDate(getValue<string>())}</span>,
      size: 120,
    },
  ];

  const table = useReactTable({
    data: history,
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
          icon={ArrowsRightLeftIcon}
          title={t("academic_ops.program_history.page.title", "Lịch sử chuyển ngành")}
          subtitle={
            selectedStudent
              ? t("academic_ops.program_history.page.subtitle_student", "Sinh viên: {{name}}", {
                  name: selectedStudent.fullname,
                })
              : t(
                  "academic_ops.program_history.page.subtitle",
                  "Chọn sinh viên để xem lịch sử chuyển ngành",
                )
          }
        />

        <div className="flex w-full flex-col gap-5">
          {/* Student selector */}
          <FilterBar
            filters={
              <UniSelectForm
                placeholder={
                  loadingStudents
                    ? t("academic_ops.common.loading", "Đang tải...")
                    : t("academic_ops.program_history.page.student_placeholder", "-- Chọn sinh viên --")
                }
                options={students.map((s) => ({
                  value: s.id.toString(),
                  label: `${s.code} - ${s.fullname}`,
                }))}
                value={selectedStudentId ? selectedStudentId.toString() : ""}
                onChange={(v) => setSelectedStudentId(Number(v))}
                className="w-72 shrink-0"
              />
            }
            searchValue={studentSearch}
            onSearchChange={setStudentSearch}
            searchPlaceholder={t("academic_ops.program_history.page.search_student", "Tìm sinh viên theo tên...")}
          />

          {/* Empty prompt */}
          {!selectedStudentId && (
            <EmptyState
              icon={UserGroupIcon}
              title={t("academic_ops.program_history.page.select_student", "Chọn sinh viên")}
              text={t(
                "academic_ops.program_history.page.no_student_selected",
                "Vui lòng chọn sinh viên để hiển thị dữ liệu",
              )}
            />
          )}

          {selectedStudentId && loadingHistory && (
            <div className="flex h-40 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-red-600" />
            </div>
          )}

          {selectedStudentId && historyError && (
            <div className="flex h-40 items-center justify-center">
              <div className="text-center">
                <p className="mb-3 text-sm text-red-600">
                  {t("academic_ops.common.load_error", "Không thể tải dữ liệu")}
                </p>
                <Button color="info" onClick={() => refetchHistory()}>
                  {t("academic_ops.common.retry", "Thử lại")}
                </Button>
              </div>
            </div>
          )}

          {selectedStudentId && !loadingHistory && !historyError && (
            <Card className="dark:border-dark-600 dark:bg-dark-800 relative flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
              <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
                <TableToolbar
                  actions={
                    <UniButton
                      variant="orange"
                      icon={<PlusIcon className="size-4" />}
                      onClick={() => setOpenTransferModal(true)}
                    >
                      {t("academic_ops.program_history.page.btn_transfer", "Chuyển ngành")}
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
                              "academic_ops.program_history.empty",
                              "Chưa có lịch sử chuyển ngành",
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
          )}
        </div>

        {openTransferModal && selectedStudentId && (
          <TransferProgramModal
            open={openTransferModal}
            onClose={() => setOpenTransferModal(false)}
            studentId={selectedStudentId as number}
          />
        )}
      </div>
    </div>
  );
}

export default ProgramHistoryPage;
