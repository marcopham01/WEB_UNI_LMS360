import { useTranslation } from "react-i18next";
import { useState, useRef, useCallback } from "react";
import useLecturer from "../../services/useLecturer";
import LecturerTable from "./lecturer-table";
import AddLecturerModal from "./AddLecturerModal";
import { Lecturer } from "@/apis/modules/lecturers";
import { useNavigate } from "react-router";
import { UniButton, UniButtonVariant } from "@/components/shared/UniButton";
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { toast } from "sonner";

import useManageLecturer from "../hooks/useManageLecturer";
import {
  ConfirmModal,
  ConfirmMessages,
} from "@/components/shared/ConfirmModal";
import FilterSection from "./sections/FilterSection";

import PlusIcon from "@/assets/icons/PlusIcon";

export type FilterProps = {
  faculty_id: string;
  major_id: string;
  work_status: string;
  gender: string;
  position: string;
  academic_degree: string;
  employment_type: string;
  keyword: string;
};

export default function LecturerOverview() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedLecturers, setSelectedLecturers] = useState<Lecturer[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const addLecturerModalRef = useRef<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSingleDeleteConfirm, setShowSingleDeleteConfirm] = useState(false);
  const [lecturerToDelete, setLecturerToDelete] = useState<Lecturer | null>(
    null,
  );
  const [filters, setFilters] = useState<FilterProps>({
    faculty_id: "",
    major_id: "",
    work_status: "",
    gender: "",
    position: "",
    academic_degree: "",
    employment_type: "",
    keyword: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const { deleteLecturerService, deleteMultipleLecturerService } =
    useManageLecturer();

  // Use lecturer hook
  const { lecturers, fetchLecturers, isLoading, pagination } = useLecturer({
    page_id: currentPage,
    per_page: itemsPerPage,
  });

  const handleFilterChange = (field: keyof FilterProps, value: string) => {
    setFilters({ ...filters, [field]: value });
  };

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((perPage: number) => {
    setItemsPerPage(perPage);
    setCurrentPage(1);
  }, []);

  // button actions handle
  const handleAddNewLecturer = () => {
    addLecturerModalRef.current?.showModal();
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      const lecturerIds = selectedLecturers.map((lecturer) => lecturer.id);
      await deleteMultipleLecturerService(lecturerIds);
      setSelectedLecturers([]);
      await fetchLecturers({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error("Error deleting lecturers:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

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

  // Action handlers for table buttons
  const handleViewLecturer = useCallback(
    (lecturer: Lecturer) => {
      navigate(`/management-user/teacher/detail/${lecturer.id}`);
    },
    [navigate],
  );

  const handleEditLecturer = useCallback(
    (lecturer: Lecturer) => {
      navigate(`/management-user/teacher/detail/${lecturer.id}?mode=edit`);
    },
    [navigate],
  );

  const handleDeleteLecturer = useCallback(
    async (lecturer: Lecturer) => {
      await deleteLecturerService({
        lecturer_id: lecturer.id,
      });
      await fetchLecturers({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
    },
    [deleteLecturerService, fetchLecturers, currentPage, itemsPerPage],
  );

  const handleConfirmDeleteLecturer = useCallback((lecturer: Lecturer) => {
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
        per_page: itemsPerPage,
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
    itemsPerPage,
  ]);

  const handleCancelSingleDelete = useCallback(() => {
    setShowSingleDeleteConfirm(false);
    setLecturerToDelete(null);
  }, []);

  const handleDeleteLecturers = useCallback(
    async (lecturers: Lecturer[]) => {
      await deleteMultipleLecturerService(
        lecturers.map((lecturer) => lecturer.id),
      );
      await fetchLecturers({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
    },
    [deleteMultipleLecturerService, fetchLecturers, currentPage, itemsPerPage],
  );

  // Handle selection change from table
  const handleSelectionChange = useCallback((selectedLecturers: Lecturer[]) => {
    setSelectedLecturers(selectedLecturers);
  }, []);

  const handleAddNewLecturerSuccess = useCallback(
    (lecturer: Lecturer) => {
      setSelectedLecturers([]); // Reset selection when adding new lecturer
      fetchLecturers({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
    },
    [fetchLecturers, currentPage, itemsPerPage],
  );

  const actionsButton = [
    {
      label: t("management_user_page.teacher.add_lecturer"),
      icon: <PlusIcon className="size-4" />,
      color: "orange",
      onClick: handleAddNewLecturer,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Filter Section */}
      <FilterSection filters={filters} onFilterChange={handleFilterChange} />

      {/* Table Section */}
      <div className="space-y-4">
        {/* Title + Actions */}
        <PageHeader
          className="mb-0"
          title={t("management_user_page.teacher.all_lecturers")}
          titleClassName="text-xl font-bold text-gray-800 dark:text-gray-200 lg:text-xl xl:text-xl"
        />

        {/* Data Table */}
        <LecturerTable
          lecturers={lecturers}
          toolbar={
            <TableToolbar
              actions={
                <>
                  {actionsButton.map((action) => (
                    <UniButton
                      key={action.label}
                      {...action}
                      children={action.label}
                      variant={action.color as UniButtonVariant}
                    />
                  ))}
                </>
              }
            />
          }
          onEdit={handleEditLecturer}
          onDelete={handleDeleteLecturer}
          onDeleteMultiple={handleDeleteLecturers}
          onView={handleViewLecturer}
          onSelectionChange={handleSelectionChange}
          onConfirmDelete={handleConfirmDeleteLecturer}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* Add Lecturer Modal */}
      <AddLecturerModal
        ref={addLecturerModalRef}
        onSuccess={handleAddNewLecturerSuccess}
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        show={showDeleteConfirm}
        onClose={handleCancelDelete}
        onOk={handleConfirmDelete}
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
