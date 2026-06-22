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
  SubjectPrerequisite,
  listSubjectPrerequisites,
  subjectPrerequisitesApi,
} from "@/apis/modules/subject_prerequisites";
import { normalizeString } from "@/utils/stringUtils";
import { subjectsApi } from "@/apis/modules/uni_subjects";

import PrerequisitesDatatable from "./prerequisites-datatable/index";
import AddPrerequisiteModal from "./segment/AddPrerequisiteModal";
import EditPrerequisiteModal from "./segment/EditPrerequisiteModal";

// ---------------------------------------------------------------------------

interface PrerequisitesPageProps {
  /** Khi truyền vào (mode panel trong màn chi tiết học phần), ẩn selector nội bộ. */
  subjectId?: string | number;
}

export function PrerequisitesPage({ subjectId: subjectIdProp }: PrerequisitesPageProps = {}) {
  const { t } = useTranslation();

  const isEmbedded = subjectIdProp !== undefined && subjectIdProp !== null && subjectIdProp !== "";
  const [internalSubjectId, setInternalSubjectId] = useState<string>("");
  const selectedSubjectId = isEmbedded ? String(subjectIdProp) : internalSubjectId;
  const setSelectedSubjectId = setInternalSubjectId;
  const [searchTerm, setSearchTerm] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SubjectPrerequisite | null>(null);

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
    { value: "", label: t("academic_ops.prerequisites.select_subject_placeholder", "-- Chọn học phần --") },
    ...subjectItems.map((s: any) => ({
      value: String(s.id),
      label: `${s.code} — ${s.name}`,
    })),
  ];

  // Load điều kiện tiên quyết của học phần đã chọn
  const {
    data: prereqRes,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["subject_prerequisites_nested", selectedSubjectId],
    queryFn: () => listSubjectPrerequisites(selectedSubjectId),
    enabled: !!selectedSubjectId,
  });

  const allItems: SubjectPrerequisite[] =
    prereqRes?.data?.data?.items ?? prereqRes?.data?.items ?? [];

  const filteredItems = useMemo(
    () =>
      allItems.filter((item) => {
        if (!searchTerm) return true;
        const norm = normalizeString(searchTerm);
        return (
          normalizeString(item.required_subject_code ?? "").includes(norm) ||
          normalizeString(item.required_subject_name ?? "").includes(norm)
        );
      }),
    [allItems, searchTerm],
  );

  const handleEdit = (item: SubjectPrerequisite) => {
    setSelectedItem(item);
    setOpenEdit(true);
  };

  const handleDelete = async (item: SubjectPrerequisite): Promise<boolean> => {
    try {
      await subjectPrerequisitesApi.remove(item.id);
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
                      "academic_ops.prerequisites.select_subject_placeholder",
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
                "academic_ops.prerequisites.search_placeholder",
                "Tìm điều kiện...",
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
                  {t("academic_ops.prerequisites.add_btn", "Thêm điều kiện")}
                </UniButton>
              </div>

              {isLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-red-600" />
                </div>
              ) : (
                <PrerequisitesDatatable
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
                  "academic_ops.prerequisites.select_subject_hint",
                  "Vui lòng chọn học phần để xem danh sách điều kiện tiên quyết",
                )}
              </p>
            </div>
          )}
        </div>

        {selectedSubjectId && (
          <>
            <AddPrerequisiteModal
              open={openAdd}
              onClose={() => setOpenAdd(false)}
              subjectId={selectedSubjectId}
            />
            <EditPrerequisiteModal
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
          title={t("academic_ops.prerequisites.page_title", "Điều kiện tiên quyết")}
          subtitle={t(
            "academic_ops.prerequisites.page_subtitle",
            "Quản lý điều kiện tiên quyết của học phần",
          )}
        />
        {body}
      </div>
    </div>
  );
}

export default PrerequisitesPage;
