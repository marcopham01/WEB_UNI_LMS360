import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { UserGroupIcon } from "@heroicons/react/24/outline";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { toast } from "sonner";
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
import { conductScoresApi, type ConductScore } from "@/apis/modules/conduct_scores";
import StudentApi from "@/apis/modules/students";
import type { Student } from "@/apis/modules/students";
import { useFormatDate } from "@/utils/formatDate";
import UpsertConductScoreModal from "./components/UpsertConductScoreModal";

function ScoreBadge({ score }: { score: number }) {
  const cls =
    score >= 90
      ? "bg-green-100 text-green-700"
      : score >= 70
        ? "bg-blue-100 text-blue-700"
        : score >= 50
          ? "bg-yellow-100 text-yellow-700"
          : "bg-red-100 text-red-700";
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold",
        cls,
      )}
    >
      {score}
    </span>
  );
}

function StatusBadge({ status }: { status: ConductScore["status"] }) {
  const { t } = useTranslation();
  const isApproved = status === "approved";
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        isApproved ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700",
      )}
    >
      {isApproved
        ? t("academic_ops.conduct_scores.status.approved", "Đã duyệt")
        : t("academic_ops.conduct_scores.status.draft", "Chờ duyệt")}
    </span>
  );
}

export function ConductScoresPage() {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const queryClient = useQueryClient();

  const [selectedStudentId, setSelectedStudentId] = useState<number | "">("");
  const [studentSearch, setStudentSearch] = useState("");
  const [openUpsertModal, setOpenUpsertModal] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);

  const { data: studentsRes, isLoading: loadingStudents } = useQuery({
    queryKey: ["students_selector", studentSearch],
    queryFn: () => StudentApi.getStudents({ page_id: 1, per_page: -1, name: studentSearch }),
    staleTime: 2 * 60 * 1000,
  });

  const students: Student[] = studentsRes?.items ?? [];

  const {
    data: scoresRes,
    isLoading: loadingScores,
    error: scoresError,
    refetch: refetchScores,
  } = useQuery({
    queryKey: ["conduct_scores", selectedStudentId],
    queryFn: () => conductScoresApi.list(selectedStudentId as number),
    enabled: !!selectedStudentId,
  });

  const scores: ConductScore[] = (scoresRes as any)?.data?.items ?? [];

  const approveMutation = useMutation({
    mutationFn: (id: number) => conductScoresApi.approve(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["conduct_scores", selectedStudentId],
      });
      toast.success(t("academic_ops.conduct_scores.toast.approve_success", "Duyệt điểm thành công"));
    },
    onError: () => {
      toast.error(t("academic_ops.conduct_scores.toast.approve_error", "Duyệt điểm thất bại"));
    },
  });

  const handleApprove = useCallback(
    (id: number) => approveMutation.mutate(id),
    [approveMutation],
  );

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  const columns: ColumnDef<ConductScore>[] = [
    {
      id: "stt",
      header: t("academic_ops.conduct_scores.columns.stt", "STT"),
      cell: ({ row }) => <span>{row.index + 1}</span>,
      size: 60,
    },
    {
      id: "semester_name",
      accessorKey: "semester_name",
      header: t("academic_ops.conduct_scores.columns.semester", "Học kỳ"),
      size: 160,
    },
    {
      id: "score",
      accessorKey: "score",
      header: t("academic_ops.conduct_scores.columns.score", "Điểm rèn luyện"),
      cell: ({ getValue }) => <ScoreBadge score={getValue<number>()} />,
      size: 120,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("academic_ops.conduct_scores.columns.status", "Trạng thái"),
      cell: ({ getValue }) => <StatusBadge status={getValue<ConductScore["status"]>()} />,
      size: 120,
    },
    {
      id: "note",
      accessorKey: "note",
      header: t("academic_ops.conduct_scores.columns.note", "Ghi chú"),
      size: 180,
    },
    {
      id: "updated_at",
      accessorKey: "updated_at",
      header: t("academic_ops.conduct_scores.columns.updated_at", "Cập nhật"),
      cell: ({ getValue }) => <span>{formatDate(getValue<string>())}</span>,
      size: 120,
    },
    {
      id: "actions",
      header: t("academic_ops.conduct_scores.columns.actions", "Duyệt"),
      cell: ({ row }) =>
        row.original.status === "draft" ? (
          <UniButton
            variant="green"
            className="!h-7 !px-3 !text-xs"
            onClick={() => handleApprove(row.original.id)}
            disabled={approveMutation.isPending}
          >
            {t("academic_ops.conduct_scores.btn_approve", "Duyệt")}
          </UniButton>
        ) : null,
      enableSorting: false,
      size: 90,
    },
  ];

  const table = useReactTable({
    data: scores,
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
          title={t("academic_ops.conduct_scores.page.title", "Điểm rèn luyện")}
          subtitle={
            selectedStudent
              ? t("academic_ops.conduct_scores.page.subtitle_student", "Sinh viên: {{name}}", {
                  name: selectedStudent.fullname,
                })
              : t(
                  "academic_ops.conduct_scores.page.subtitle",
                  "Chọn sinh viên để xem và nhập điểm rèn luyện",
                )
          }
        />

        <div className="flex w-full flex-col gap-5">
          {/* Student selector */}
          <div className="mb-6">
            <FilterBar
              filters={
                <UniSelectForm
                  placeholder={
                    loadingStudents
                      ? t("academic_ops.common.loading", "Đang tải...")
                      : t(
                          "academic_ops.conduct_scores.page.student_placeholder",
                          "-- Chọn sinh viên --",
                        )
                  }
                  options={students.map((s) => ({
                    value: s.id.toString(),
                    label: `${s.code} - ${s.fullname}`,
                  }))}
                  value={selectedStudentId ? selectedStudentId.toString() : ""}
                  onChange={(v) => setSelectedStudentId(Number(v))}
                  className="w-80 shrink-0"
                />
              }
              searchValue={studentSearch}
              onSearchChange={setStudentSearch}
              searchPlaceholder={t(
                "academic_ops.conduct_scores.page.search_student",
                "Tìm sinh viên theo tên...",
              )}
            />
          </div>

          {/* Empty prompt */}
          {!selectedStudentId && (
            <EmptyState
              icon={UserGroupIcon}
              title={t("academic_ops.conduct_scores.page.select_student", "Chọn sinh viên")}
              text={t(
                "academic_ops.conduct_scores.page.no_student_selected",
                "Vui lòng chọn sinh viên để hiển thị dữ liệu",
              )}
            />
          )}

          {selectedStudentId && loadingScores && (
            <div className="flex h-40 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-red-600" />
            </div>
          )}

          {selectedStudentId && scoresError && (
            <div className="flex h-40 items-center justify-center">
              <div className="text-center">
                <p className="mb-3 text-sm text-red-600">
                  {t("academic_ops.common.load_error", "Không thể tải dữ liệu")}
                </p>
                <Button color="info" onClick={() => refetchScores()}>
                  {t("academic_ops.common.retry", "Thử lại")}
                </Button>
              </div>
            </div>
          )}

          {selectedStudentId && !loadingScores && !scoresError && (
            <Card className="dark:border-dark-600 dark:bg-dark-800 relative flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
              <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
                <TableToolbar
                  actions={
                    <UniButton
                      variant="orange"
                      icon={<PlusIcon className="size-4" />}
                      onClick={() => setOpenUpsertModal(true)}
                    >
                      {t("academic_ops.conduct_scores.page.btn_enter", "Nhập điểm")}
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
                            text={t(
                              "academic_ops.conduct_scores.empty",
                              "Chưa có điểm rèn luyện nào",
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

        {openUpsertModal && selectedStudentId && (
          <UpsertConductScoreModal
            open={openUpsertModal}
            onClose={() => setOpenUpsertModal(false)}
            studentId={selectedStudentId as number}
          />
        )}
      </div>
    </div>
  );
}

export default ConductScoresPage;
