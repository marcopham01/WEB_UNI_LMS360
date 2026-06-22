import { useForm, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useState, useCallback } from "react";

import { Button } from "@/components/ui";
import { UniSelect } from "@/components/shared/select/UniSelect";
import InputGroup from "../../components/InputGroup";
import useFaculty from "../../services/useFaculty";
import useDepartment from "../../services/useDepartment";
import useLecturer from "../../services/useLecturer";
import LecturerTable from "./lecturer-table";

import DiagramsIcon from "@/assets/manage-user-icons/diagrams-icon.svg";
import BookIcon from "@/assets/manage-user-icons/book-icon.svg";
import { Lecturer } from "@/apis/modules/lecturers";
import { useNavigate } from "react-router";
import { UniButton } from "@/components/shared/UniButton";
import useManageLecturer from "../hooks/useManageLecturer";
import {
  ConfirmModal,
  ConfirmMessages,
} from "@/components/shared/ConfirmModal";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

// Types
interface FormData {
  faculty: string;
  department: string;
}

export default function LecturerByDepartment() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [faculty, setFaculty] = useState<string>("");
  const [department, setDepartment] = useState<string>("");
  const [showTable, setShowTable] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedLecturers, setSelectedLecturers] = useState<Lecturer[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSingleDeleteConfirm, setShowSingleDeleteConfirm] = useState(false);
  const [lecturerToDelete, setLecturerToDelete] = useState<Lecturer | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const { faculties, isLoading: isLoadingFaculties } = useFaculty();
  const { departments, isLoading: isLoadingDepartments } = useDepartment();

  const { deleteLecturerService, deleteMultipleLecturerService } =
    useManageLecturer();

  // Use lecturer hook with filters
  const { lecturers, fetchLecturers } = useLecturer({
    page_id: currentPage,
    per_page: 20,
    faculty_id: faculty ? parseInt(faculty) : undefined,
    department_id: department ? parseInt(department) : undefined,
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      faculty: "",
      department: "",
    },
  });

  // Transform faculties data to options format
  const facultyOptions = [
    { label: "", value: "", disabled: true },
    ...faculties.map((faculty: any) => ({
      label: faculty.name || faculty.title || "Unknown Faculty",
      value: faculty.id?.toString() || faculty.slug || "unknown",
    })),
  ];

  // Transform departments data to options format
  const departmentOptions = [
    { label: "", value: "", disabled: true },
    ...departments.map((department: any) => ({
      label: department.name || department.title || "Unknown Department",
      value: department.id?.toString() || department.slug || "unknown",
    })),
  ];

  const onSubmit = (data: FormData) => {
    setFaculty(data.faculty);
    setDepartment(data.department || "");
    setCurrentPage(1);
    setShowTable(true);

    // Fetch lecturers with new filters
    fetchLecturers({
      page_id: 1,
      per_page: 20,
      faculty_id: data.faculty ? parseInt(data.faculty) : undefined,
      department_id: data.department ? parseInt(data.department) : undefined,
    });
  };

  const handleEditLecturer = useCallback(
    (lecturer: Lecturer) => {
      navigate(`/management-user/teacher/detail/${lecturer.id}?mode=edit`);
    },
    [navigate],
  );

  const handleDeleteLecturer = useCallback(
    async (lecturer: Lecturer) => {
      try {
        setIsDeleting(true);
        await deleteLecturerService({
          lecturer_id: lecturer.id,
        });
        await fetchLecturers({
          page_id: currentPage,
          per_page: 20,
          faculty_id: faculty ? parseInt(faculty) : undefined,
          department_id: department ? parseInt(department) : undefined,
        });
      } catch (error) {
        console.error("Error deleting lecturer:", error);
      } finally {
        setIsDeleting(false);
      }
    },
    [deleteLecturerService, fetchLecturers, currentPage, faculty, department],
  );

  const handleDeleteLecturers = useCallback(
    async (lecturers: Lecturer[]) => {
      try {
        setIsDeleting(true);
        const lecturerIds = lecturers.map((lecturer) => lecturer.id);
        await deleteMultipleLecturerService(lecturerIds);
        setSelectedLecturers([]);
        await fetchLecturers({
          page_id: currentPage,
          per_page: 20,
          faculty_id: faculty ? parseInt(faculty) : undefined,
          department_id: department ? parseInt(department) : undefined,
        });
        setShowDeleteConfirm(false);
      } catch (error) {
        console.error("Error deleting lecturers:", error);
      } finally {
        setIsDeleting(false);
      }
    },
    [
      deleteMultipleLecturerService,
      fetchLecturers,
      currentPage,
      faculty,
      department,
    ],
  );

  const handleViewLecturer = useCallback(
    (lecturer: Lecturer) => {
      navigate(`/management-user/teacher/detail/${lecturer.id}`);
    },
    [navigate],
  );

  const handleConfirmDelete = useCallback((lecturer: Lecturer) => {
    setLecturerToDelete(lecturer);
    setShowSingleDeleteConfirm(true);
  }, []);

  const handleConfirmSingleDelete = useCallback(async () => {
    if (!lecturerToDelete) return;

    try {
      setIsDeleting(true);
      await deleteLecturerService({
        lecturer_id: lecturerToDelete.id,
      });
      await fetchLecturers({
        page_id: currentPage,
        per_page: 20,
        faculty_id: faculty ? parseInt(faculty) : undefined,
        department_id: department ? parseInt(department) : undefined,
      });
      setShowSingleDeleteConfirm(false);
      setLecturerToDelete(null);
    } catch (error) {
      console.error("Error deleting lecturer:", error);
    } finally {
      setIsDeleting(false);
    }
  }, [
    lecturerToDelete,
    deleteLecturerService,
    fetchLecturers,
    currentPage,
    faculty,
    department,
  ]);

  const handleCancelSingleDelete = useCallback(() => {
    setShowSingleDeleteConfirm(false);
    setLecturerToDelete(null);
  }, []);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteConfirm(false);
  }, []);

  // Handle selection change from table
  const handleSelectionChange = useCallback((selectedLecturers: Lecturer[]) => {
    setSelectedLecturers(selectedLecturers);
  }, []);

  // Custom messages for bulk delete confirmation
  const deleteConfirmMessages: ConfirmMessages = {
    pending: {
      title: t("management_user_page.teacher.confirm_delete.title_pending"),
      description: t(
        "management_user_page.teacher.confirm_delete.description_pending",
        {
          count: selectedLecturers.length,
        },
      ),
      actionText: t(
        "management_user_page.teacher.confirm_delete.action_pending",
      ),
    },
    success: {
      title: t("management_user_page.teacher.confirm_delete.title_success"),
      description: t(
        "management_user_page.teacher.confirm_delete.description_success",
        {
          count: selectedLecturers.length,
        },
      ),
      actionText: t(
        "management_user_page.teacher.confirm_delete.action_success",
      ),
    },
    error: {
      title: t("management_user_page.teacher.confirm_delete.title_error"),
      description: t(
        "management_user_page.teacher.confirm_delete.description_error",
      ),
      actionText: t("management_user_page.teacher.confirm_delete.action_error"),
    },
  };

  // Custom messages for single delete confirmation
  const singleDeleteConfirmMessages: ConfirmMessages = {
    pending: {
      title: t(
        "management_user_page.teacher.confirm_single_delete.title_pending",
      ),
      description: t(
        "management_user_page.teacher.confirm_single_delete.description_pending",
        {
          name: lecturerToDelete?.user_fullname || "",
        },
      ),
      actionText: t(
        "management_user_page.teacher.confirm_single_delete.action_pending",
      ),
    },
    success: {
      title: t(
        "management_user_page.teacher.confirm_single_delete.title_success",
      ),
      description: t(
        "management_user_page.teacher.confirm_single_delete.description_success",
        {
          name: lecturerToDelete?.user_fullname || "",
        },
      ),
      actionText: t(
        "management_user_page.teacher.confirm_single_delete.action_success",
      ),
    },
    error: {
      title: t(
        "management_user_page.teacher.confirm_single_delete.title_error",
      ),
      description: t(
        "management_user_page.teacher.confirm_single_delete.description_error",
      ),
      actionText: t(
        "management_user_page.teacher.confirm_single_delete.action_error",
      ),
    },
  };

  return (
    <div className="space-y-6">
      {/* select to continue */}
      {!showTable && (
        <div className="w-[440px] text-start">
          <h2 className="mb-6 text-xl font-semibold text-gray-800 dark:text-gray-200">
            {t("management_user_page.teacher.choose_to_continue")}
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto max-w-2xl space-y-6"
          >
            {/* Faculty Selection */}
            <InputGroup
              label={t("management_user_page.teacher.choose_faculty")}
              icon={DiagramsIcon}
              height="h-14"
              error={errors.faculty?.message}
              children={
                <Controller
                  name="faculty"
                  control={control}
                  rules={{
                    required: t(
                      "management_user_page.teacher.choose_faculty_required",
                    ),
                    validate: (value) =>
                      value !== "" ||
                      t("management_user_page.teacher.choose_faculty_required"),
                  }}
                  render={({ field: { onChange, value } }) => (
                    <UniSelect
                      value={value}
                      onChange={onChange}
                      options={
                        isLoadingFaculties
                          ? [
                              {
                                label: t("common.loading"),
                                value: "",
                                disabled: true,
                              },
                            ]
                          : facultyOptions
                      }
                      disabled={isLoadingFaculties}
                      placeholder={t(
                        "management_user_page.teacher.choose_faculty",
                      )}
                      className="w-[440px]"
                    />
                  )}
                />
              }
            />

            <InputGroup
              label={t("management_user_page.teacher.choose_department")}
              icon={BookIcon}
              height="h-14"
              error={errors.department?.message}
              children={
                <Controller
                  name="department"
                  control={control}
                  rules={{}}
                  render={({ field: { onChange, value } }) => (
                    <UniSelect
                      value={value}
                      onChange={onChange}
                      options={
                        isLoadingDepartments
                          ? [
                              {
                                label: t("common.loading"),
                                value: "",
                                disabled: true,
                              },
                            ]
                          : departmentOptions
                      }
                      disabled={isLoadingDepartments}
                      placeholder={t(
                        "management_user_page.teacher.choose_department",
                      )}
                      className="w-[440px]"
                    />
                  )}
                />
              }
            />

            {/* Show List Button */}
            <div className="flex justify-center pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary-600 hover:bg-primary-700 focus:ring-primary-500 flex items-center space-x-2 rounded-lg px-6 py-3 text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:opacity-50"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <span>
                  {isSubmitting
                    ? t("common.processing")
                    : t("management_user_page.teacher.show_list")}
                </span>
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Lecturer Table */}
      {showTable && (
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-start">
            <UniButton variant="outline" onClick={() => setShowTable(false)}>
              <ArrowLeftIcon className="h-4 w-4" />
            </UniButton>
            <h3 className="ml-4 text-lg font-semibold text-gray-800 dark:text-gray-200">
              {t("management_user_page.teacher.teacher_list")}
            </h3>
          </div>
          <LecturerTable
            lecturers={lecturers}
            onEdit={handleEditLecturer}
            onDelete={handleDeleteLecturer}
            onDeleteMultiple={handleDeleteLecturers}
            onView={handleViewLecturer}
            onSelectionChange={handleSelectionChange}
            onConfirmDelete={handleConfirmDelete}
          />
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        show={showDeleteConfirm}
        onClose={handleCancelDelete}
        onOk={() => handleDeleteLecturers(selectedLecturers)}
        state="pending"
        messages={deleteConfirmMessages}
        confirmLoading={isDeleting}
      />

      {/* Single Delete Confirmation Modal */}
      <ConfirmModal
        show={showSingleDeleteConfirm}
        onClose={handleCancelSingleDelete}
        onOk={handleConfirmSingleDelete}
        state="pending"
        messages={singleDeleteConfirmMessages}
        confirmLoading={isDeleting}
      />
    </div>
  );
}
