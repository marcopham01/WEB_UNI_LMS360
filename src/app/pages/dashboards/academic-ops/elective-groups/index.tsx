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
  ElectiveGroup,
  listElectiveGroups,
  electiveGroupsApi,
} from "@/apis/modules/elective_groups";
import { normalizeString } from "@/utils/stringUtils";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

import ElectiveGroupsDatatable from "./elective-groups-datatable/index";
import AddElectiveGroupModal from "./segment/AddElectiveGroupModal";
import EditElectiveGroupModal from "./segment/EditElectiveGroupModal";

const trainingProgramsApi = createCrudApi("training_programs");

// ---------------------------------------------------------------------------

interface ElectiveGroupsPageProps {
  /** Khi truyền vào (mode panel trong màn chi tiết khung CTĐT), ẩn selector nội bộ. */
  programId?: string | number;
}

export function ElectiveGroupsPage({ programId: programIdProp }: ElectiveGroupsPageProps = {}) {
  const { t } = useTranslation();

  const isEmbedded = programIdProp !== undefined && programIdProp !== null && programIdProp !== "";
  const [internalProgramId, setInternalProgramId] = useState<string>("");
  const selectedProgramId = isEmbedded ? String(programIdProp) : internalProgramId;
  const setSelectedProgramId = setInternalProgramId;
  const [searchTerm, setSearchTerm] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ElectiveGroup | null>(null);

  // Load danh sách CTĐT (chỉ cần khi standalone)
  const { data: programsRes } = useQuery({
    queryKey: ["training_programs", { per_page: -1 }],
    queryFn: () => trainingProgramsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !isEmbedded,
  });

  const programItems: any[] =
    programsRes?.data?.data?.items ?? programsRes?.data?.items ?? [];

  const programOptions = [
    { value: "", label: t("academic_ops.elective_groups.select_program_placeholder", "-- Chọn chương trình đào tạo --") },
    ...programItems.map((p: any) => ({
      value: String(p.id),
      label: `${p.code ?? ""} — ${p.name ?? p.title ?? ""}`,
    })),
  ];

  // Load nhóm tự chọn của CTĐT đã chọn
  const {
    data: groupsRes,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["elective_groups_nested", selectedProgramId],
    queryFn: () => listElectiveGroups(selectedProgramId),
    enabled: !!selectedProgramId,
  });

  const allItems: ElectiveGroup[] =
    groupsRes?.data?.data?.items ?? groupsRes?.data?.items ?? [];

  const filteredItems = useMemo(
    () =>
      allItems.filter((item) => {
        if (!searchTerm) return true;
        const norm = normalizeString(searchTerm);
        return (
          normalizeString(item.group_code ?? "").includes(norm) ||
          normalizeString(item.name ?? "").includes(norm)
        );
      }),
    [allItems, searchTerm],
  );

  const handleEdit = (item: ElectiveGroup) => {
    setSelectedItem(item);
    setOpenEdit(true);
  };

  const handleDelete = async (item: ElectiveGroup): Promise<boolean> => {
    try {
      await electiveGroupsApi.remove(item.id);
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
                      "academic_ops.elective_groups.select_program_placeholder",
                      "-- Chọn chương trình đào tạo --",
                    )}
                    options={programOptions}
                    value={selectedProgramId}
                    onChange={(v) => setSelectedProgramId(String(v))}
                    className="w-80 shrink-0"
                  />
                ) : undefined
              }
              searchValue={isEmbedded ? undefined : (selectedProgramId ? searchTerm : undefined)}
              onSearchChange={setSearchTerm}
              searchPlaceholder={t(
                "academic_ops.elective_groups.search_placeholder",
                "Tìm nhóm tự chọn...",
              )}
            />
          </div>

          {selectedProgramId && (
            <>
              <div className={`flex flex-wrap gap-3 ${isEmbedded ? "justify-end" : ""}`}>
                <UniButton
                  variant="orange"
                  icon={<PlusIcon className="size-4" />}
                  onClick={() => setOpenAdd(true)}
                  className={isEmbedded ? "ml-auto" : ""}
                >
                  {t("academic_ops.elective_groups.add_btn", "Thêm nhóm tự chọn")}
                </UniButton>
              </div>

              {isLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-red-600" />
                </div>
              ) : (
                <ElectiveGroupsDatatable
                  data={filteredItems}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}

          {!selectedProgramId && (
            <div className="flex h-64 items-center justify-center">
              <p className="dark:text-dark-400 text-gray-500">
                {t(
                  "academic_ops.elective_groups.select_program_hint",
                  "Vui lòng chọn chương trình đào tạo để xem danh sách nhóm tự chọn",
                )}
              </p>
            </div>
          )}
        </div>

        {selectedProgramId && (
          <>
            <AddElectiveGroupModal
              open={openAdd}
              onClose={() => setOpenAdd(false)}
              programId={selectedProgramId}
            />
            <EditElectiveGroupModal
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
          title={t("academic_ops.elective_groups.page_title", "Nhóm tự chọn")}
          subtitle={t(
            "academic_ops.elective_groups.page_subtitle",
            "Quản lý nhóm tự chọn trong từng chương trình đào tạo",
          )}
        />
        {body}
      </div>
    </div>
  );
}

export default ElectiveGroupsPage;
