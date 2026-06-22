import { useState, useMemo, useCallback, type MouseEvent } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { PlusIcon, AcademicCapIcon, PencilSquareIcon, TrashIcon, EyeIcon, BookOpenIcon } from "@heroicons/react/20/solid";
import { useQuery } from "@tanstack/react-query";

import { useCrudResource } from "@/hooks/useCrudResource";
import { normalizeString } from "@/utils/stringUtils";
import { useConfirmDelete } from "@/hooks/useConfirmDelete";
import { courseSectionApi, type CourseSection } from "@/apis/modules/course_sections";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { Card, Table, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { RowActionsMenu } from "@/components/shared/table/RowActionsMenu";
import { stickyActions } from "@/components/shared/table/stickyActions";
import CourseSectionFormModal from "./components/CourseSectionFormModal";

const subjectApi = createCrudApi("uni_subjects");
const semesterApi = createCrudApi("semesters");
const lecturerApi = createCrudApi("lecturers");

function extractList(res: any): any[] {
  const root = res?.data?.data ?? res?.data ?? {};
  return root.items ?? root.list ?? (Array.isArray(root) ? root : []);
}

function statusLabel(status: string, t: ReturnType<typeof useTranslation>["t"]) {
  const map: Record<string, string> = {
    open: t("academic_ops.course_sections.status.open", "Đang mở"),
    closed: t("academic_ops.course_sections.status.closed", "Đã đóng"),
    cancelled: t("academic_ops.course_sections.status.cancelled", "Đã hủy"),
  };
  return map[status] ?? status;
}

function statusColor(status: string) {
  if (status === "open") return "text-green-600";
  if (status === "closed") return "text-gray-500";
  return "text-red-500";
}

export function CourseSectionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState<CourseSection | null>(null);
  const [resolvingId, setResolvingId] = useState<number | null>(null);

  // Resolve-or-create the shadow H5P course for this section, then jump into the
  // authoring page (DetailCourse reads :id as the course_id / dashed UUID).
  const openMaterials = async (section: CourseSection) => {
    if (resolvingId) return;
    setResolvingId(section.id);
    try {
      const materials = await courseSectionApi.getMaterials(section.id);
      navigate(`/course-structure/${materials.course_id}/detail`);
    } catch {
      // ApiService already toasts the backend error.
    } finally {
      setResolvingId(null);
    }
  };

  const statusOptions = [
    { value: "", label: t("academic_ops.course_sections.status.all", "Tất cả") },
    { value: "open", label: t("academic_ops.course_sections.status.open", "Đang mở") },
    { value: "closed", label: t("academic_ops.course_sections.status.closed", "Đã đóng") },
  ];

  const { items, isLoading, createMutation, updateMutation, removeMutation } =
    useCrudResource<CourseSection>(courseSectionApi);

  const { data: subjectsRes } = useQuery({ queryKey: ["uni_subjects"], queryFn: () => subjectApi.list({ per_page: -1 }) });
  const { data: semestersRes } = useQuery({ queryKey: ["semesters"], queryFn: () => semesterApi.list({ per_page: -1 }) });
  const { data: lecturersRes } = useQuery({ queryKey: ["lecturers"], queryFn: () => lecturerApi.list({ per_page: -1 }) });

  const subjectOptions = useMemo(
    () => extractList(subjectsRes).map((s: any) => ({ value: String(s.id), label: `${s.code} - ${s.title ?? s.name ?? s.id}` })),
    [subjectsRes],
  );

  const subjectCodeById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of extractList(subjectsRes)) m[String(s.id)] = s.code ?? "";
    return m;
  }, [subjectsRes]);

  const semesterOptions = useMemo(
    () => extractList(semestersRes).map((s: any) => ({ value: String(s.id), label: s.name ?? s.title ?? String(s.id) })),
    [semestersRes],
  );

  const lecturerOptions = useMemo(
    () =>
      extractList(lecturersRes).map((l: any) => {
        const name = l.user_fullname ?? l.full_name ?? l.name ?? l.title ?? `GV#${l.id}`;
        const code = l.lecturer_code ?? l.code ?? l.user_code;
        return { value: String(l.id), label: code ? `${name} (${code})` : name };
      }),
    [lecturersRes],
  );

  const lecturerLabelById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const o of lecturerOptions) m[o.value] = o.label;
    return m;
  }, [lecturerOptions]);

  // Tự sinh mã lớp học phần: <mã học phần>-N<số nhóm kế tiếp trong cùng học kỳ>.
  const generateCode = useCallback(
    (subjectId: string, semesterId: string) => {
      if (!subjectId) return "";
      const base = subjectCodeById[subjectId] || `HP${subjectId}`;
      const seq =
        items.filter(
          (s) =>
            String(s.subject_id) === subjectId &&
            (!semesterId || String(s.semester_id) === semesterId),
        ).length + 1;
      return `${base}-N${String(seq).padStart(2, "0")}`;
    },
    [subjectCodeById, items],
  );

  const { deleteRowMeta, modal: deleteModal } = useConfirmDelete<CourseSection>({
    onDelete: async (item) => {
      await removeMutation.mutateAsync(item.id);
      return true;
    },
    messages: {
      pending: {
        title: t("academic_ops.course_sections.delete.title", "Xóa lớp học phần"),
        description: t("academic_ops.course_sections.delete.desc", "Bạn có chắc chắn muốn xóa lớp học phần này?"),
        actionText: t("academic_ops.common.delete", "Xóa"),
      },
      success: { title: t("academic_ops.common.deleted", "Đã xóa"), description: "", actionText: "" },
      error: { title: t("academic_ops.common.delete_failed", "Xóa thất bại"), description: "", actionText: "" },
      cancelText: t("academic_ops.common.cancel", "Hủy"),
    },
  });

  const filtered = items.filter(
    (s) =>
      normalizeString(s.code ?? "").includes(normalizeString(search)) &&
      (!statusFilter || s.status === statusFilter),
  );

  const handleSubmit = async (data: Partial<CourseSection>) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, body: data });
    } else {
      await createMutation.mutateAsync(data);
    }
    setEditing(null);
    setOpenModal(false);
  };

  const openEdit = (item: CourseSection) => {
    setEditing(item);
    setOpenModal(true);
  };

  const openAdd = () => {
    setEditing(null);
    setOpenModal(true);
  };

  if (isLoading) return <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />;

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={AcademicCapIcon}
          title={t("academic_ops.course_sections.page.title", "Lớp học phần")}
          subtitle={t("academic_ops.course_sections.page.subtitle", "Quản lý lớp học phần trong học kỳ")}
        />

        <div className="flex w-full flex-col gap-5">
          <FilterBar
            filters={
              <UniSelectForm
                placeholder={t("academic_ops.course_sections.filter.status", "Lọc theo trạng thái")}
                options={statusOptions}
                value={statusFilter}
                onChange={(v) => setStatusFilter(v as string)}
                className="w-44 shrink-0"
              />
            }
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder={t("academic_ops.course_sections.page.search_placeholder", "Tìm theo mã lớp...")}
          />

          {filtered.length === 0 ? (
            <EmptyState text={t("academic_ops.common.no_data", "Không có dữ liệu")} />
          ) : (
            <Card className="dark:border-dark-600 dark:bg-dark-800 rounded-lg border border-gray-200 bg-white shadow-sm">
              <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
                <TableToolbar
                  actions={
                    <UniButton variant="orange" icon={<PlusIcon className="size-4" />} onClick={openAdd}>
                      {t("academic_ops.course_sections.page.add_btn", "Thêm lớp học phần")}
                    </UniButton>
                  }
                />
              </div>
              <div className="overflow-x-auto">
                <Table hoverable className="w-full text-left">
                  <THead>
                    <Tr>
                      <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                        STT
                      </Th>
                      <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                        {t("academic_ops.course_sections.columns.code", "Mã lớp")}
                      </Th>
                      <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                        {t("academic_ops.course_sections.columns.subject", "Học phần")}
                      </Th>
                      <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                        {t("academic_ops.course_sections.columns.semester", "Học kỳ")}
                      </Th>
                      <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                        {t("academic_ops.course_sections.columns.lecturer_id", "GV")}
                      </Th>
                      <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                        {t("academic_ops.course_sections.columns.max_capacity", "Sĩ số")}
                      </Th>
                      <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium">
                        {t("academic_ops.course_sections.columns.status", "Trạng thái")}
                      </Th>
                      <Th
                        className={clsx(
                          "text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium",
                          stickyActions.head,
                        )}
                      >
                        {t("academic_ops.common.actions", "Thao tác")}
                      </Th>
                    </Tr>
                  </THead>
                  <TBody>
                    {filtered.map((section, idx) => (
                      <Tr
                        key={section.id}
                        onClick={() => openMaterials(section)}
                        aria-busy={resolvingId === section.id}
                        title={t("academic_ops.common.materials", "Học liệu")}
                        className={clsx(
                          "dark:border-dark-700 dark:hover:bg-dark-700 cursor-pointer border-b border-gray-100 transition-colors hover:bg-gray-50",
                          resolvingId === section.id && "opacity-60",
                        )}
                      >
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-900">{idx + 1}</Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm font-medium text-gray-900">
                          {section.code}
                        </Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                          {subjectOptions.find((o) => o.value === String(section.subject_id))?.label ?? section.subject_id}
                        </Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                          {semesterOptions.find((o) => o.value === String(section.semester_id))?.label ?? section.semester_id}
                        </Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                          {section.lecturer_id
                            ? (lecturerLabelById[String(section.lecturer_id)] ?? section.lecturer_id)
                            : "-"}
                        </Td>
                        <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-600">
                          {section.max_capacity || "-"}
                        </Td>
                        <Td className="px-4 py-3 text-sm">
                          <span className={statusColor(section.status)}>{statusLabel(section.status, t)}</span>
                        </Td>
                        <Td
                          className={clsx("px-4 py-3 text-sm", stickyActions.cell)}
                          onClick={(e: MouseEvent) => e.stopPropagation()}
                        >
                          <RowActionsMenu
                            actions={[
                              {
                                label:
                                  resolvingId === section.id
                                    ? t("academic_ops.common.materials_resolving", "Đang mở học liệu...")
                                    : t("academic_ops.common.materials", "Học liệu"),
                                icon: BookOpenIcon,
                                onClick: () => openMaterials(section),
                              },
                              {
                                // Màn Học của SV (read-only). GV/admin xem-như-SV.
                                label: t("academic_ops.common.go_learn", "Vào học"),
                                icon: AcademicCapIcon,
                                onClick: () => navigate(`/learn/${section.id}`),
                              },
                              {
                                label: t("academic_ops.common.detail", "Chi tiết"),
                                icon: EyeIcon,
                                onClick: () => navigate(`/academic-ops/course-sections/${section.id}`),
                              },
                              {
                                label: t("academic_ops.common.edit", "Sửa"),
                                icon: PencilSquareIcon,
                                onClick: () => openEdit(section),
                              },
                              {
                                label: t("academic_ops.common.delete", "Xóa"),
                                icon: TrashIcon,
                                danger: true,
                                onClick: () => deleteRowMeta({ original: section } as any),
                              },
                            ]}
                          />
                        </Td>
                      </Tr>
                    ))}
                  </TBody>
                </Table>
              </div>
            </Card>
          )}
        </div>

        <CourseSectionFormModal
          open={openModal}
          onClose={() => {
            setOpenModal(false);
            setEditing(null);
          }}
          item={editing}
          subjectOptions={subjectOptions}
          semesterOptions={semesterOptions}
          lecturerOptions={lecturerOptions}
          generateCode={generateCode}
          onSubmit={handleSubmit}
          isPending={createMutation.isPending || updateMutation.isPending}
        />

        {deleteModal}
      </div>
    </div>
  );
}

export default CourseSectionsPage;
