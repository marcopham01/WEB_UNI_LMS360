import { useQuery } from "@tanstack/react-query";
import { FilterBar } from "@/components/shared/FilterBar";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { normalizeString } from "@/utils/stringUtils";

// Local Imports
import { Faculty } from "./faculties-datatable/facultyTypes";
import FacultiesDatatable from "./faculties-datatable/index";
import AddFacultyModal from "./segment/AddFacultiesModal";
import EditFacultyModal from "./segment/EditFacultyModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniSelect } from "@/components/shared/select/UniSelect";
import { UniButton } from "@/components/shared/UniButton";
import { Button } from "@/components/ui";
import DepartmentIcon from "@/assets/icons/DepartmentIcon";
import PlusIcon from "@/assets/icons/PlusIcon";
import { useAppSelector } from "@/stores/redux/hooks";
import { FacultiesApi } from "@/apis";
import LecturersApi from "@/apis/modules/lecturers";

const buildStatusOptions = (t: any) => [
  {
    value: "all",
    label: t("faculties_page.status.all"),
    disabled: false,
  },
  {
    value: "true",
    label: t("faculties_page.status.active"),
    disabled: false,
  },
  {
    value: "false",
    label: t("faculties_page.status.inactive"),
    disabled: false,
  },
];

// ----------------------------------------------------------------------

export function FacultiesPage() {
  const { t } = useTranslation();
  const courseId = useAppSelector(
    (state) => state.common.course.selectedCourseId,
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
  const [description, setDescription] = useState("");

  // Fetch faculties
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

  const {
    data: lecturersResponse,
    isLoading: isLoadingLecturers,
    error: lecturersError,
    refetch: refetchLecturers,
  } = useQuery({
    queryKey: ["lecturers", courseId],
    queryFn: () => {
      return LecturersApi.fetchLecturers({
        pageId: 1,
        perPage: 100,
      });
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const facultiesData = facultiesResponse?.data?.items || [];
  const headofDepartment =
    lecturersResponse?.data?.lecturers?.filter(
      (lecturer: any) => lecturer.position === "Trưởng khoa",
    ) || [];

  const filteredFaculties = facultiesData.filter((faculty: any) => {
    const norm = normalizeString(searchTerm);
    const matchesSearch =
      normalizeString(faculty.title ?? "").includes(norm) ||
      normalizeString(faculty.code ?? "").includes(norm);
    const matchesStatus =
      statusFilter === "all" || String(faculty.is_active) === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
  };

  const handleEditFaculty = (faculty: Faculty) => {
    setSelectedFaculty(faculty);
    setOpenEditModal(true);
  };

  const handleDeleteFaculty = async (faculty: Faculty): Promise<boolean> => {
    try {
      await FacultiesApi.deleteFaculty(faculty.id);
      await refetchFaculties();
      return true;
    } catch (error) {
      console.error("Delete faculty failed:", error);
      return false;
    }
  };

  const handleDeleteFaculties = async (
    faculties: Faculty[],
  ): Promise<boolean> => {
    try {
      // Delete all faculties in parallel
      const deletePromises = faculties.map((faculty) =>
        FacultiesApi.deleteFaculty(faculty.id),
      );

      await Promise.all(deletePromises);
      await refetchFaculties();
      return true;
    } catch (error) {
      console.error("Bulk delete faculties failed:", error);
      return false;
    }
  };

  const isLoading = isLoadingFaculties || isLoadingLecturers;
  const error = facultiesError || lecturersError;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p>{t("faculties_page.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("faculties_page.error.load_failed")}
          </p>
          <Button
            color="info"
            onClick={() => {
              refetchFaculties();
              refetchLecturers();
            }}
          >
            {t("faculties_page.buttons.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={DepartmentIcon}
          title={t("faculties_page.title")}
          subtitle={
            filteredFaculties.length === 0 && facultiesData.length === 0
              ? t("faculties_page.subtitle.empty_all")
              : filteredFaculties.length === 0
                ? t("faculties_page.subtitle.no_match", {
                    count: facultiesData.length,
                  })
                : t("faculties_page.subtitle.list_summary", {
                    faculties: filteredFaculties.length,
                    lecturers: headofDepartment.length,
                  })
          }
        />

        {/* Filters */}
        <div className="flex w-full flex-col gap-5">
          <FilterBar
            filters={
              <UniSelect
                placeholder={t("faculties_page.status_placeholder")}
                options={buildStatusOptions(t)}
                className="w-44 shrink-0"
                value={statusFilter}
                onChange={(value) => handleStatusChange(value as string)}
              />
            }
            searchValue={searchTerm}
            onSearchChange={handleSearch}
            searchPlaceholder={t("faculties_page.search_placeholder")}
          />

          {/* Data Table or Empty State */}
          {filteredFaculties.length === 0 ? (
            <div className="flex h-96 items-center justify-center">
              <div className="px-4 text-center">
                <div className="dark:bg-dark-700 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 sm:h-20 sm:w-20">
                  <DepartmentIcon className="dark:text-dark-400 h-8 w-8 text-gray-400 sm:h-10 sm:w-10" />
                </div>
                <h3 className="dark:text-dark-100 mb-2 text-base font-medium text-gray-900 sm:text-lg">
                  {t("faculties_page.empty.title")}
                </h3>
                <p className="dark:text-dark-300 mx-auto mb-4 max-w-md text-sm text-gray-500">
                  {searchTerm || statusFilter !== "all"
                    ? t("faculties_page.empty.filter_no_results")
                    : t("faculties_page.empty.no_items")}
                </p>
                {!searchTerm && statusFilter === "all" && (
                  <UniButton
                    variant="orange"
                    icon={<PlusIcon className="size-4" />}
                    onClick={() => setOpenAddModal(true)}
                    className="w-full sm:w-auto"
                  >
                    {t("faculties_page.buttons.add_first")}
                  </UniButton>
                )}
              </div>
            </div>
          ) : (
            <FacultiesDatatable
              facultiesData={filteredFaculties as unknown as Faculty[]}
              lecturersData={lecturersResponse?.data?.lecturers || []}
              toolbar={
                <TableToolbar
                  meta={t("faculties_page.count", {
                    count: filteredFaculties.length,
                    defaultValue: "{{count}} khoa",
                  })}
                  actions={
                    <>
                      <UniButton
                        variant="orange"
                        icon={<PlusIcon className="size-4" />}
                        onClick={() => setOpenAddModal(true)}
                      >
                        {t("faculties_page.buttons.add_new")}
                      </UniButton>
                    </>
                  }
                />
              }
              onEditFaculty={handleEditFaculty}
              onDeleteFaculty={handleDeleteFaculty}
              onDeleteFaculties={handleDeleteFaculties}
            />
          )}
        </div>

        <AddFacultyModal
          open={openAddModal}
          onClose={() => setOpenAddModal(false)}
          statusOptions={buildStatusOptions(t)}
          statusFilter={statusFilter}
          onChangeStatus={handleStatusChange}
          description={description}
          setDescription={(v: string) => setDescription(v)}
          headofDepartment={headofDepartment}
          refetchFaculties={refetchFaculties}
        />

        <EditFacultyModal
          open={openEditModal}
          onClose={() => setOpenEditModal(false)}
          faculty={selectedFaculty}
          headofDepartment={headofDepartment}
          refetchFaculties={refetchFaculties}
        />
      </div>
    </div>
  );
}

export default FacultiesPage;
