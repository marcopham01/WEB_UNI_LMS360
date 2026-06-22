import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MagnifyingGlassIcon, EyeIcon } from "@heroicons/react/20/solid";
import { useNavigate } from "react-router";

import { PageHeader } from "@/components/shared/PageHeader";
import { UniButton } from "@/components/shared/UniButton";
import { UniInput } from "@/components/shared/input/UniInput";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import BookIcon from "@/assets/icons/BookIcon";
import PlusIcon from "@/assets/icons/PlusIcon";

import {
  ProgramSubject,
  listProgramSubjects,
  programSubjectsApi,
} from "@/apis/modules/program_subjects";
import { normalizeString } from "@/utils/stringUtils";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

import ProgramSubjectsDatatable from "./program-subjects-datatable/index";
import AddProgramSubjectModal from "./segment/AddProgramSubjectModal";
import EditProgramSubjectModal from "./segment/EditProgramSubjectModal";

const trainingProgramsApi = createCrudApi("training_programs");

// ---------------------------------------------------------------------------

interface ProgramSubjectsPageProps {
  /** Khi truyền vào (mode panel trong màn chi tiết khung CTĐT), ẩn selector nội bộ. */
  programId?: string | number;
}

export function ProgramSubjectsPage({ programId: programIdProp }: ProgramSubjectsPageProps = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  void qc;

  const isEmbedded = programIdProp !== undefined && programIdProp !== null && programIdProp !== "";
  const [internalProgramId, setInternalProgramId] = useState<string>("");
  const selectedProgramId = isEmbedded ? String(programIdProp) : internalProgramId;
  const setSelectedProgramId = setInternalProgramId;
  const [searchTerm, setSearchTerm] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ProgramSubject | null>(null);

  // Load danh sách CTĐT cho dropdown (chỉ cần khi standalone)
  const { data: programsRes } = useQuery({
    queryKey: ["training_programs", { per_page: -1 }],
    queryFn: () => trainingProgramsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !isEmbedded,
  });

  const programItems: any[] =
    programsRes?.data?.data?.items ?? programsRes?.data?.items ?? [];

  const programOptions = [
    { value: "", label: t("academic_ops.program_subjects.select_program_placeholder", "-- Chọn chương trình đào tạo --") },
    ...programItems.map((p: any) => ({
      value: String(p.id),
      label: `${p.code ?? ""} — ${p.name ?? p.title ?? ""}`,
    })),
  ];

  // Load học phần của CTĐT đã chọn
  const {
    data: subjectsRes,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["program_subjects_nested", selectedProgramId],
    queryFn: () => listProgramSubjects(selectedProgramId),
    enabled: !!selectedProgramId,
  });

  const allItems: ProgramSubject[] =
    subjectsRes?.data?.data?.items ?? subjectsRes?.data?.items ?? [];

  const filteredItems = useMemo(
    () =>
      allItems.filter((item) => {
        if (!searchTerm) return true;
        const norm = normalizeString(searchTerm);
        return (
          normalizeString(item.subject_code ?? "").includes(norm) ||
          normalizeString(item.subject_name ?? "").includes(norm)
        );
      }),
    [allItems, searchTerm],
  );

  const handleEdit = (item: ProgramSubject) => {
    setSelectedItem(item);
    setOpenEdit(true);
  };

  const handleDelete = async (item: ProgramSubject): Promise<boolean> => {
    try {
      await programSubjectsApi.remove(item.id);
      await refetch();
      return true;
    } catch {
      return false;
    }
  };

  const body = (
    <>
        <div className="flex w-full flex-col gap-5">
          {/* Parent selector — chỉ hiển thị khi standalone */}
          <div className="flex flex-wrap items-center gap-4">
            {!isEmbedded && (
              <div className="w-full sm:w-80">
                <UniSelect
                  placeholder={t(
                    "academic_ops.program_subjects.select_program_placeholder",
                    "-- Chọn chương trình đào tạo --",
                  )}
                  options={programOptions}
                  value={selectedProgramId}
                  onChange={(v) => setSelectedProgramId(String(v))}
                  className="w-full"
                />
              </div>
            )}
            {selectedProgramId && (
              <UniInput
                placeholder={t(
                  "academic_ops.program_subjects.search_placeholder",
                  "Tìm học phần...",
                )}
                prefix={<MagnifyingGlassIcon className="size-4" />}
                className="h-10 w-full sm:w-72"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            )}
          </div>

          {selectedProgramId && (
            <>
              {/* Actions */}
              <div className={`flex flex-wrap gap-3 ${isEmbedded ? "justify-end" : ""}`}>
                <UniButton
                  variant="orange"
                  icon={<PlusIcon className="size-4" />}
                  onClick={() => setOpenAdd(true)}
                  className={isEmbedded ? "ml-auto" : ""}
                >
                  {t("academic_ops.program_subjects.add_btn", "Thêm học phần")}
                </UniButton>
                {!isEmbedded && (
                  <UniButton
                    variant="outline"
                    icon={<EyeIcon className="size-4" />}
                    onClick={() => navigate(`/academic-ops/program-subjects/${selectedProgramId}`)}
                  >
                    {t("academic_ops.program_subjects.open_detail", "Chi tiết khung CTĐT")}
                  </UniButton>
                )}
              </div>

              {/* Table */}
              {isLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-red-600" />
                </div>
              ) : (
                <ProgramSubjectsDatatable
                  data={filteredItems}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}

          {!selectedProgramId && (
            <EmptyState
              icon={BookIcon}
              title={t(
                "academic_ops.program_subjects.empty_title",
                "Chưa chọn chương trình",
              )}
              text={t(
                "academic_ops.program_subjects.select_program_hint",
                "Vui lòng chọn chương trình đào tạo để xem danh sách học phần",
              )}
              action={
                !isEmbedded ? (
                  <UniButton
                    variant="orange"
                    icon={<PlusIcon className="size-4" />}
                    onClick={() => navigate("/organization/programs")}
                  >
                    {t(
                      "academic_ops.program_subjects.add_program_btn",
                      "Thêm khung CTĐT",
                    )}
                  </UniButton>
                ) : undefined
              }
            />
          )}
        </div>

        {selectedProgramId && (
          <>
            <AddProgramSubjectModal
              open={openAdd}
              onClose={() => setOpenAdd(false)}
              programId={selectedProgramId}
            />
            <EditProgramSubjectModal
              open={openEdit}
              onClose={() => { setOpenEdit(false); setSelectedItem(null); }}
              item={selectedItem}
              programId={selectedProgramId}
            />
          </>
        )}
    </>
  );

  if (isEmbedded) return body;

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={BookIcon}
          title={t("academic_ops.program_subjects.page_title", "Khung CTĐT — Học phần")}
          subtitle={t(
            "academic_ops.program_subjects.page_subtitle",
            "Quản lý học phần trong từng chương trình đào tạo",
          )}
        />
        {body}
      </div>
    </div>
  );
}

export default ProgramSubjectsPage;
