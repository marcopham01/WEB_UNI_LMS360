import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { FilterBar } from "@/components/shared/FilterBar";
import { toast } from "sonner";
import { normalizeString } from "@/utils/stringUtils";

// Icons
import MajorsDatatable from "./majors-datatable";
import AddMajorModal from "./segment/AddMajorModal";
import EditMajorModal from "./segment/EditMajorModal";
import DepartmentIcon from "@/assets/icons/DepartmentIcon";
import PlusIcon from "@/assets/icons/PlusIcon";

// Components
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { UniButton } from "@/components/shared/UniButton";
import { Button } from "@/components/ui";

// APIs & Store
import { MajorsApi, FacultiesApi } from "@/apis/modules";
import { useAppSelector } from "@/stores/redux/hooks";
import { usePageFilter } from "@/hooks/usePageFilter";
import {
  hydrateFromParams as hydrateMajorFilters,
  setFacultyId as setMajorFaculty,
  setSearchTerm as setMajorSearch,
  setStatus as setMajorStatus,
} from "@/stores/redux/modules/departments/majors";

const buildStatusOptions = (t: any) => [
  {
    value: "active",
    label: t("majors_page.status.active"),
    disabled: false,
  },
  {
    value: "inactive",
    label: t("majors_page.status.inactive"),
    disabled: false,
  },
];

export default function MajorsPage() {
  const { t } = useTranslation();
  const courseId = useAppSelector((s) => s.common.course.selectedCourseId);

  const { filters, actions } = usePageFilter({
    select: (s) => (s as any).majorsFilters,
    hydrate: hydrateMajorFilters,
    setters: {
      searchTerm: setMajorSearch,
      status: setMajorStatus,
      facultyId: setMajorFaculty,
    },
    paramKeys: {
      searchTerm: "search",
      status: "status",
      facultyId: "faculty",
    },
    shouldOmit: (key, value) =>
      (key === "status" && value === "all") ||
      (key === "facultyId" && value === "all") ||
      (key === "searchTerm" && !value),
  });

  // Local state synchronized with Redux filters
  const [searchTerm, setSearchTerm] = useState(filters.searchTerm);
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive">(
    filters.status,
  );
  const [facultyFilter, setFacultyFilter] = useState<string | number>(
    filters.facultyId,
  );

  useEffect(() => {
    setSearchTerm(filters.searchTerm);
    setStatusFilter(filters.status);
    setFacultyFilter(filters.facultyId);
  }, [filters.searchTerm, filters.status, filters.facultyId]);

  // Fetch faculties for filter dropdown
  const {
    data: facultiesResponse,
    isLoading: isLoadingFaculties,
    error: facultiesError,
    refetch: refetchFaculties,
  } = useQuery({
    queryKey: ["faculties", courseId],
    queryFn: () =>
      FacultiesApi.fetchFaculties({
        pageId: 1,
        perPage: -1,
        title: searchTerm,
        course_id: courseId?.toString() || "",
      }),
  });

  const facultiesData = useMemo(
    () => facultiesResponse?.data?.items ?? [],
    [facultiesResponse?.data?.items],
  );

  const facultyOptions = useMemo(() => {
    const base = [
      {
        value: "all" as const,
        label: t("majors_page.faculty.all"),
        disabled: false,
      },
    ];
    const dynamic = facultiesData.map((f: any) => ({
      value: f.id as number,
      label: f.title as string,
      disabled: false,
    }));
    return [...base, ...dynamic];
  }, [facultiesData, t]);

  // Fetch majors with current filters
  const {
    data: majorsResponse,
    isLoading: isLoadingMajors,
    error: majorsError,
    refetch: refetchMajors,
  } = useQuery({
    queryKey: ["majors", courseId],
    queryFn: () =>
      MajorsApi.fetchMajors({
        pageId: 1,
        perPage: -1,
        course_id: courseId?.toString() || "",
      }),
  });

  const majors = useMemo(
    () => majorsResponse?.data?.items ?? [],
    [majorsResponse?.data?.items],
  );

  // Client-side filtering (similar to Subjects page)
  const filtered = useMemo(() => {
    const norm = normalizeString((searchTerm || "").trim());
    return majors.filter((item: any) => {
      // Search by title only (major name)
      const matchesSearch = normalizeString(item.title ?? "").includes(norm);
      const matchesStatus = item.status === statusFilter;
      const matchesFaculty =
        facultyFilter === "all" || facultyFilter === undefined
          ? true
          : String(item.faculty_id) === String(facultyFilter);
      return matchesSearch && matchesStatus && matchesFaculty;
    });
  }, [majors, searchTerm, statusFilter, facultyFilter]);

  const isLoading = isLoadingMajors || isLoadingFaculties;
  const error = majorsError || facultiesError;

  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedMajor, setSelectedMajor] = useState<any>(null);

  // Handler functions
  const handleDeleteMajor = async (major: any): Promise<boolean> => {
    try {
      await MajorsApi.deleteMajor(major.id);
      await refetchMajors();
      toast.success(t("majors_page.toast.delete_success"));
      return true;
    } catch (error: any) {
      toast.error(error?.message || t("majors_page.toast.delete_error"));
      return false;
    }
  };

  const handleDeleteMajors = async (majors: any[]): Promise<boolean> => {
    if (!majors?.length) return true;
    try {
      await Promise.all(majors.map((m) => MajorsApi.deleteMajor(m.id)));
      await refetchMajors();
      toast.success(t("majors_page.toast.bulk_delete_success"));
      return true;
    } catch (error: any) {
      toast.error(error?.message || t("majors_page.toast.bulk_delete_error"));
      return false;
    }
  };

  const handleEditMajor = (major: any) => {
    setSelectedMajor(major);
    setOpenEditModal(true);
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p>{t("majors_page.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("majors_page.error.load_failed")}
          </p>
          <Button
            color="info"
            onClick={() => {
              refetchMajors();
              refetchFaculties();
            }}
          >
            {t("majors_page.buttons.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:text-dark-100">
      <PageHeader
        icon={DepartmentIcon}
        title={t("majors_page.title")}
        subtitle={
          filtered.length === 0 && majors.length === 0
            ? t("majors_page.subtitle.empty_all")
            : filtered.length === 0
              ? t("majors_page.subtitle.no_match", {
                  count: majors.length,
                })
              : t("majors_page.subtitle.list_summary", {
                  majors: filtered.length,
                })
        }
      />

      {/* Filters */}
      <div className="mt-8 mb-6">
        <FilterBar
          filters={
            <>
              <UniSelect
                placeholder={t("majors_page.status_placeholder")}
                options={buildStatusOptions(t)}
                className="w-44 shrink-0"
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v as "active" | "inactive");
                  actions.status?.(v);
                }}
              />
              <UniSelect
                placeholder={t("majors_page.faculty_placeholder")}
                className="w-52 shrink-0"
                options={facultyOptions}
                value={facultyFilter}
                onChange={(v) => {
                  setFacultyFilter(v);
                  actions.facultyId?.(v);
                }}
              />
            </>
          }
          searchValue={searchTerm}
          onSearchChange={(v) => {
            setSearchTerm(v);
            actions.searchTerm?.(v);
          }}
          searchPlaceholder={t("majors_page.search_placeholder")}
        />
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="flex h-96 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
              <DepartmentIcon className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("majors_page.empty.title")}
            </h3>
            <p className="mb-4 text-sm text-gray-500">
              {searchTerm
                ? t("majors_page.empty.filter_no_results")
                : t("majors_page.empty.no_items")}
            </p>
            {!searchTerm && facultyFilter === "all" && (
              <UniButton
                variant="orange"
                icon={<PlusIcon className="size-4" />}
                onClick={() => setOpenAddModal(true)}
              >
                {t("majors_page.buttons.add_first")}
              </UniButton>
            )}
          </div>
        </div>
      ) : (
        <MajorsDatatable
          majorsData={filtered as any}
          toolbar={
            <TableToolbar
              actions={
                <>
                  <UniButton
                    variant="orange"
                    icon={<PlusIcon className="size-4" />}
                    onClick={() => setOpenAddModal(true)}
                  >
                    {t("majors_page.buttons.add_new")}
                  </UniButton>
                </>
              }
            />
          }
          onEditMajor={handleEditMajor}
          onDeleteMajor={handleDeleteMajor}
          onDeleteMajors={handleDeleteMajors}
        />
      )}

      {/* Add Modal */}
      <AddMajorModal
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onCreated={() => refetchMajors()}
        facultyOptions={facultyOptions.filter((o) => o.value !== "all") as any}
      />

      {/* Edit Modal */}
      <EditMajorModal
        open={openEditModal}
        onClose={() => {
          setOpenEditModal(false);
          setSelectedMajor(null);
        }}
        major={selectedMajor}
        facultyOptions={facultyOptions as any}
      />
    </div>
  );
}
