import { useTranslation } from "react-i18next";
import { useState, useRef, useCallback } from "react";
import useStudent from "../../services/useStudent";
import StudentTable from "./student-table";
import { Student } from "@/apis/modules/students";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import useManageStudent from "../hooks/useManageStudent";
import {
  ConfirmModal,
  ConfirmMessages,
} from "@/components/shared/ConfirmModal";
import AddStudentModal from "./AddStudentModal";
import { UniButton, UniButtonVariant } from "@/components/shared/UniButton";
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";

import PlusIcon from "@/assets/icons/PlusIcon";

export default function StudentOverview() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const addStudentModalRef = useRef<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSingleDeleteConfirm, setShowSingleDeleteConfirm] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { deleteStudentService, deleteMultipleStudentService } =
    useManageStudent();

  // Use student hook
  const { students, fetchStudents, pagination, isLoading } = useStudent({
    page_id: currentPage,
    per_page: itemsPerPage,
  });

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((perPage: number) => {
    setItemsPerPage(perPage);
    setCurrentPage(1);
  }, []);

  // button actions handle
  const handleAddNewStudent = () => {
    addStudentModalRef.current?.showModal();
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      const studentIds = selectedStudents.map((student) => student.id);
      await deleteMultipleStudentService(studentIds);
      setSelectedStudents([]);
      await fetchStudents({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error("Error deleting students:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  const handleConfirmDeleteStudent = useCallback((student: Student) => {
    setStudentToDelete(student);
    setShowSingleDeleteConfirm(true);
  }, []);

  const handleConfirmSingleDelete = useCallback(async () => {
    if (!studentToDelete) return;

    try {
      setIsDeleting(true);
      await deleteStudentService({
        student_id: studentToDelete.id,
      });
      await fetchStudents({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
      setShowSingleDeleteConfirm(false);
      setStudentToDelete(null);
    } catch (error) {
      console.error("Error deleting student:", error);
    } finally {
      setIsDeleting(false);
    }
  }, [
    studentToDelete,
    deleteStudentService,
    fetchStudents,
    currentPage,
    itemsPerPage,
  ]);

  const handleCancelSingleDelete = useCallback(() => {
    setShowSingleDeleteConfirm(false);
    setStudentToDelete(null);
  }, []);

  // Custom messages for bulk delete confirmation
  const deleteConfirmMessages: ConfirmMessages = {
    pending: {
      title: t("management_user_page.student.delete_confirm.title"),
      description: t("management_user_page.student.delete_confirm.message", {
        count: selectedStudents.length,
      }),
      actionText: t("management_user_page.student.delete_confirm.action"),
    },
    success: {
      title: t("management_user_page.student.delete_success.title"),
      description: t(
        "management_user_page.student.delete_success.description",
        {
          count: selectedStudents.length,
        },
      ),
      actionText: t("management_user_page.student.delete_success.action"),
    },
    error: {
      title: t("management_user_page.student.delete_error.title"),
      description: t("management_user_page.student.delete_error.description"),
      actionText: t("management_user_page.student.delete_error.action"),
    },
    cancelText: t("management_user_page.student.delete_cancel"),
  };

  // Custom messages for single delete confirmation
  const singleDeleteConfirmMessages: ConfirmMessages = {
    pending: {
      title: t(
        "management_user_page.student.confirm_single_delete.title_pending",
      ),
      description: t(
        "management_user_page.student.confirm_single_delete.description_pending",
        {
          name: studentToDelete?.fullname || "",
        },
      ),
      actionText: t(
        "management_user_page.student.confirm_single_delete.action_pending",
      ),
    },
    success: {
      title: t(
        "management_user_page.student.confirm_single_delete.title_success",
      ),
      description: t(
        "management_user_page.student.confirm_single_delete.description_success",
        {
          name: studentToDelete?.fullname || "",
        },
      ),
      actionText: t(
        "management_user_page.student.confirm_single_delete.action_success",
      ),
    },
    error: {
      title: t(
        "management_user_page.student.confirm_single_delete.title_error",
      ),
      description: t(
        "management_user_page.student.confirm_single_delete.description_error",
      ),
      actionText: t(
        "management_user_page.student.confirm_single_delete.action_error",
      ),
    },
  };

  // Action handlers for table buttons
  const handleViewStudent = useCallback(
    (student: Student) => {
      navigate(`/management-user/student/detail/${student.id}`);
    },
    [navigate],
  );

  const handleEditStudent = useCallback(
    (student: Student) => {
      navigate(`/management-user/student/detail/${student.id}?mode=edit`);
    },
    [navigate],
  );

  const handleDeleteStudent = useCallback(
    async (student: Student) => {
      await deleteStudentService({
        student_id: student.id,
      });
      await fetchStudents({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
    },
    [deleteStudentService, fetchStudents, currentPage, itemsPerPage],
  );

  const handleDeleteStudents = useCallback(
    async (students: Student[]) => {
      const studentIds = students.map((student) => student.id);
      await deleteMultipleStudentService(studentIds);
      await fetchStudents({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
    },
    [deleteMultipleStudentService, fetchStudents, currentPage, itemsPerPage],
  );

  // Handle selection change from table
  const handleSelectionChange = useCallback((selectedStudents: Student[]) => {
    setSelectedStudents(selectedStudents);
  }, []);

  const handleAddNewStudentSuccess = useCallback(
    (student: Student) => {
      setSelectedStudents([]); // Reset selection when adding new student
      fetchStudents({
        page_id: currentPage,
        per_page: itemsPerPage,
      });
    },
    [fetchStudents, currentPage, itemsPerPage],
  );

  const actionsButton = [
    {
      label: t("management_user_page.student.add_student"),
      icon: <PlusIcon className="size-4 shrink-0" />,
      color: "orange",
      onClick: handleAddNewStudent,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Table Section */}
      <div className="space-y-4">
        {/* Title + Actions */}
        <PageHeader
          className="mb-0"
          title={t("management_user_page.student.all_students")}
          titleClassName="text-xl font-bold text-gray-800 dark:text-gray-200 lg:text-xl xl:text-xl"
        />

        {/* Data Table */}
        <StudentTable
          students={students}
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
          onEdit={handleEditStudent}
          onView={handleViewStudent}
          onSelectionChange={handleSelectionChange}
          onConfirmDelete={handleConfirmDeleteStudent}
          onDelete={handleDeleteStudent}
          onDeleteMultiple={handleDeleteStudents}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      <AddStudentModal
        ref={addStudentModalRef}
        onSuccess={handleAddNewStudentSuccess}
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
