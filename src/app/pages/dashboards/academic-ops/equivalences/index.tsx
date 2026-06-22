import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelect } from "@/components/shared/select/UniSelect";
import BookIcon from "@/assets/icons/BookIcon";
import PlusIcon from "@/assets/icons/PlusIcon";

import {
  SubjectEquivalence,
  listSubjectEquivalences,
  subjectEquivalencesApi,
} from "@/apis/modules/subject_equivalences";
import { normalizeString } from "@/utils/stringUtils";
import { subjectsApi } from "@/apis/modules/uni_subjects";

import EquivalencesDatatable from "./equivalences-datatable/index";
import AddEquivalenceModal from "./segment/AddEquivalenceModal";
import EditEquivalenceModal from "./segment/EditEquivalenceModal";

// ---------------------------------------------------------------------------

interface EquivalencesPageProps {
  /** Khi truyền vào (mode panel trong màn chi tiết học phần), ẩn selector nội bộ. */
  subjectId?: string | number;
}

export function EquivalencesPage({ subjectId: subjectIdProp }: EquivalencesPageProps = {}) {
  const { t } = useTranslation();

  const isEmbedded = subjectIdProp !== undefined && subjectIdProp !== null && subjectIdProp !== "";
  const [internalSubjectId, setInternalSubjectId] = useState<string>("");
  const selectedSubjectId = isEmbedded ? String(subjectIdProp) : internalSubjectId;
  const setSelectedSubjectId = setInternalSubjectId;
  const [searchTerm, setSearchTerm] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SubjectEquivalence | null>(null);

  // Load danh sách học phần cho dropdown (chỉ cần khi standalone)
  const { data: subjectsRes } = useQuery({
    queryKey: ["uni_subjects", { per_page: -1 }],
    queryFn: () => subjectsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !isEmbedded,
  });

  const subjectItems: any[] =
    subjectsRes?.data?.data?.items ?? subjectsRes?.data?.items ?? [];

  const subjectOptions = [
    { value: "", label: t("academic_ops.equivalences.select_subject_placeholder", "-- Chọn học phần --") },
    ...subjectItems.map((s: any) => ({
      value: String(s.id),
      label: `${s.code} — ${s.name}`,
    })),
  ];

  // Load học phần tương đương của học phần đã chọn
  const {
    data: equivRes,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["subject_equivalences_nested", selectedSubjectId],
    queryFn: () => listSubjectEquivalences(selectedSubjectId),
    enabled: !!selectedSubjectId,
  });

  const allItems: SubjectEquivalence[] =
    equivRes?.data?.data?.items ?? equivRes?.data?.items ?? [];

  const filteredItems = useMemo(
    () =>
      allItems.filter((item) => {
        if (!searchTerm) return true;
        const norm = normalizeString(searchTerm);
        return (
          normalizeString(item.equivalent_subject_code ?? "").includes(norm) ||
          normalizeString(item.equivalent_subject_name ?? "").includes(norm)
        );
      }),
    [allItems, searchTerm],
  );

  const handleEdit = (item: SubjectEquivalence) => {
    setSelectedItem(item);
    setOpenEdit(true);
  };

  const handleDelete = async (item: SubjectEquivalence): Promise<boolean> => {
    try {
      await subjectEquivalencesApi.remove(item.id);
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
          <div className="mb-6">
            <FilterBar
              filters={
                !isEmbedded ? (
                  <UniSelect
                    placeholder={t(
                      "academic_ops.equivalences.select_subject_placeholder",
                      "-- Chọn học phần --",
                    )}
                    options={subjectOptions}
                    value={selectedSubjectId}
                    onChange={(v) => setSelectedSubjectId(String(v))}
                    className="w-96 shrink-0"
                  />
                ) : undefined
              }
              searchValue={isEmbedded ? undefined : (selectedSubjectId ? searchTerm : undefined)}
              onSearchChange={setSearchTerm}
              searchPlaceholder={t(
                "academic_ops.equivalences.search_placeholder",
                "Tìm học phần tương đương...",
              )}
            />
          </div>

          {selectedSubjectId && (
            <>
              <div className={`flex flex-wrap gap-3 ${isEmbedded ? "justify-end" : ""}`}>
                <UniButton
                  variant="orange"
                  icon={<PlusIcon className="size-4" />}
                  onClick={() => setOpenAdd(true)}
                  className={isEmbedded ? "ml-auto" : ""}
                >
                  {t("academic_ops.equivalences.add_btn", "Thêm tương đương")}
                </UniButton>
              </div>

              {isLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-red-600" />
                </div>
              ) : (
                <EquivalencesDatatable
                  data={filteredItems}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}

          {!selectedSubjectId && (
            <div className="flex h-64 items-center justify-center">
              <p className="dark:text-dark-400 text-gray-500">
                {t(
                  "academic_ops.equivalences.select_subject_hint",
                  "Vui lòng chọn học phần để xem danh sách học phần tương đương",
                )}
              </p>
            </div>
          )}
        </div>

        {selectedSubjectId && (
          <>
            <AddEquivalenceModal
              open={openAdd}
              onClose={() => setOpenAdd(false)}
              subjectId={selectedSubjectId}
            />
            <EditEquivalenceModal
              open={openEdit}
              onClose={() => { setOpenEdit(false); setSelectedItem(null); }}
              item={selectedItem}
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
          title={t("academic_ops.equivalences.page_title", "Học phần tương đương")}
          subtitle={t(
            "academic_ops.equivalences.page_subtitle",
            "Quản lý học phần tương đương giữa các học phần",
          )}
        />
        {body}
      </div>
    </div>
  );
}

export default EquivalencesPage;
