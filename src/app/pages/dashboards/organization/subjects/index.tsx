/* eslint-disable react-hooks/exhaustive-deps */
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { normalizeString } from "@/utils/stringUtils";


// UI shared
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import AddDepartmentModal from "./segment/AddDepartmentModal";
import EditDepartmentModal from "./segment/EditDepartmentModal";
import DepartmentsDatatable from "./departments-datatable";
import { Department } from "./departments-datatable/departmentTypes";
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { FilterBar } from "@/components/shared/FilterBar";
import { UniButton } from "@/components/shared/UniButton";
import { Button } from "@/components/ui";

// Icons
import DepartmentIcon from "@/assets/icons/DepartmentIcon";
import PlusIcon from "@/assets/icons/PlusIcon";

// Data
import { useAppSelector } from "@/stores/redux/hooks";
import {
  setSearchTerm as setDeptSearch,
  setStatus as setDeptStatus,
  setFacultyId as setDeptFaculty,
  hydrateFromParams as hydrateDeptFilters,
} from "@/stores/redux/modules/departments";
import { usePageFilter } from "@/hooks/usePageFilter";
import DepartmentsApi from "@/apis/modules/departments";
import LecturersApi from "@/apis/modules/lecturers";
import { FacultiesApi } from "@/apis";
import BookIcon from "@/assets/icons/BookIcon";

const buildStatusOptions = (t: any) => [
  {
    value: "true",
    label: t("departments_page.status.active"),
    disabled: false,
  },
  {
    value: "false",
    label: t("departments_page.status.inactive"),
    disabled: false,
  },
];

export default function SubjectsPage() {
  const { t } = useTranslation();
  const courseId = useAppSelector((s) => s.common.course.selectedCourseId);
  const { filters, actions } = usePageFilter({
    select: (s) => s.departmentsFilters,
    hydrate: hydrateDeptFilters,
    setters: {
      searchTerm: setDeptSearch,
      status: setDeptStatus,
      facultyId: setDeptFaculty,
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

  const [searchTerm, setSearchTerm] = useState(filters.searchTerm);
  const [statusFilter, setStatusFilter] = useState<"all" | "true" | "false">(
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

  const facultiesData = facultiesResponse?.data?.items || [];

  const facultyOptions = useMemo(() => {
    const base = [
      {
        value: "all" as const,
        label: t("departments_page.faculty.all"),
        disabled: false,
      },
    ];
    const dynamic = (facultiesData || []).map((f: any) => ({
      value: f.id as number,
      label: f.title as string,
      disabled: false,
    }));
    return [...base, ...dynamic];
  }, [facultiesData, t]);

  const {
    data: departmentsResponse,
    isLoading: isLoadingDepartments,
    error: departmentsError,
    refetch: refetchDepartments,
  } = useQuery({
    queryKey: ["departments", courseId],
    queryFn: () =>
      DepartmentsApi.fetchDepartments({
        pageId: 1,
        perPage: -1,
        course_id: courseId?.toString() || "",
      }),
  });

  const {
    data: lecturersResponse,
    isLoading: isLoadingLecturers,
    error: lecturersError,
  } = useQuery({
    queryKey: ["lecturers", courseId],
    queryFn: () =>
      LecturersApi.fetchLecturers({
        pageId: 1,
        perPage: 100,
      }),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const departments = departmentsResponse?.data?.items || [];
  const lecturers =
    lecturersResponse?.data?.lecturers?.filter(
      (lecture: any) => lecture.position === "Trưởng bộ môn",
    ) || [];

  const filtered = useMemo(() => {
    const norm = normalizeString((searchTerm || "").trim());
    return (departments ?? []).filter((item: any) => {
      const matchesSearch =
        normalizeString(item.title ?? "").includes(norm) ||
        normalizeString(item.code ?? "").includes(norm);
      const matchesStatus =
        statusFilter === "all" || String(item.is_active) === statusFilter;
      const matchesFaculty =
        facultyFilter === "all" || facultyFilter === undefined
          ? true
          : String(item.faculty_id) === String(facultyFilter);
      return matchesSearch && matchesStatus && matchesFaculty;
    });
  }, [departments, searchTerm, statusFilter, facultyFilter]);

  const isLoading =
    isLoadingDepartments || isLoadingLecturers || isLoadingFaculties;
  const error = departmentsError || lecturersError || facultiesError;

  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);
  // Handlers for datatable actions
  const handleEditDepartment = (department: Department) => {
    setSelectedDepartment(department);
    setOpenEditModal(true);
  };

  const handleDeleteDepartment = async (
    department: Department,
  ): Promise<boolean> => {
    try {
      await DepartmentsApi.deleteDepartment(department.id);
      await refetchDepartments();
      toast.success(
        t("departments_page.toast.delete_success", {
          defaultValue: "Xóa bộ môn thành công",
        }),
      );
      return true;
    } catch (error: any) {
      toast.error(
        error?.message ||
          t("departments_page.toast.delete_error", {
            defaultValue: "Xóa bộ môn thất bại",
          }),
      );
      return false;
    }
  };

  const handleDeleteDepartments = async (
    departments: Department[],
  ): Promise<boolean> => {
    if (!departments?.length) return true;
    try {
      await Promise.all(
        departments.map((d) => DepartmentsApi.deleteDepartment(d.id)),
      );
      await refetchDepartments();
      toast.success(
        t("departments_page.toast.bulk_delete_success", {
          defaultValue: "Đã xóa các bộ môn đã chọn",
        }),
      );
      return true;
    } catch (error: any) {
      toast.error(
        error?.message ||
          t("departments_page.toast.bulk_delete_error", {
            defaultValue: "Xóa nhiều bộ môn thất bại",
          }),
      );
      return false;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p>{t("departments_page.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("departments_page.error.load_failed")}
          </p>
          <Button
            color="info"
            onClick={() => {
              refetchDepartments();
              refetchFaculties();
            }}
          >
            {t("departments_page.buttons.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:text-dark-100">
      <PageHeader
        icon={BookIcon}
        title={t("departments_page.title")}
        subtitle={
          filtered.length === 0 && departments.length === 0
            ? t("departments_page.subtitle.empty_all")
            : filtered.length === 0
              ? t("departments_page.subtitle.no_match", {
                  count: departments.length,
                })
              : t("departments_page.subtitle.list_summary", {
                  departments: filtered.length,
                  lecturers: lecturers.length,
                })
        }
      />

      {/* Filters */}
      <div className="mt-8 mb-6">
        <FilterBar
          filters={
            <>
              <UniSelect
                placeholder={t("departments_page.status_placeholder")}
                options={buildStatusOptions(t)}
                className="w-44 shrink-0"
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v as "all" | "true" | "false");
                  actions.status?.(v);
                }}
              />
              <UniSelect
                placeholder={t("departments_page.status.all", { defaultValue: "Tất cả các khoa" })}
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
          searchPlaceholder={t("departments_page.search_placeholder")}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex h-96 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
              <DepartmentIcon className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("departments_page.empty.title")}
            </h3>
            <p className="mb-4 text-sm text-gray-500">
              {searchTerm || statusFilter !== "all"
                ? t("departments_page.empty.filter_no_results")
                : t("departments_page.empty.no_items")}
            </p>
            {!searchTerm && statusFilter === "all" && (
              <UniButton
                variant="orange"
                icon={<PlusIcon className="size-4" />}
                onClick={() => setOpenAddModal(true)}
              >
                {t("departments_page.buttons.add_first")}
              </UniButton>
            )}
          </div>
        </div>
      ) : (
        <DepartmentsDatatable
          departmentsData={filtered as unknown as Department[]}
          lecturersData={lecturers}
          toolbar={
            <TableToolbar
              actions={
                <>
                  <UniButton
                    variant="orange"
                    icon={<PlusIcon className="size-4" />}
                    onClick={() => {
                      setOpenAddModal(true);
                    }}
                  >
                    {t("departments_page.buttons.add_new")}
                  </UniButton>
                </>
              }
            />
          }
          onEditDepartment={handleEditDepartment}
          onDeleteDepartment={handleDeleteDepartment}
          onDeleteDepartments={handleDeleteDepartments}
        />
      )}
      <AddDepartmentModal
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        statusOptions={[
          { value: "true", label: t("departments_page.status.active") },
          { value: "false", label: t("departments_page.status.inactive") },
        ]}
        facultyOptions={facultyOptions}
        courseId={courseId}
        lecturersData={lecturers}
      />
      {selectedDepartment && (
        <EditDepartmentModal
          open={openEditModal}
          onClose={() => setOpenEditModal(false)}
          department={selectedDepartment}
          facultyOptions={facultyOptions}
          lecturersData={lecturers}
        />
      )}
    </div>
  );
}
