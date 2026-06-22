import { useCallback } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  formatDateToISO,
  convertIdsToNumber,
  removeEmptyValues,
} from "../../utils/dataTransform";
import { StudentFormData } from "../../types";
import { StudentApi } from "@/apis/modules/students";
import {
  CreateStudentApi,
  UpdateStudentApi,
  DeleteStudentApi,
  GetStudentDetailApi,
} from "@/apis/modules/students";

export default function useManageStudent() {
  const { t } = useTranslation();

  const getDetailStudentService = useCallback(
    async (studentId: number): Promise<GetStudentDetailApi["response"]> => {
      try {
        const res = await StudentApi.getStudentDetail({
          student_id: studentId,
        });
        return res;
      } catch (error: any) {
        console.error("Error in getDetailStudentService:", error);
        toast.error(
          t("management_user_page.student.get_detail_failed") ||
            "Không thể tải thông tin sinh viên",
        );
        throw error;
      }
    },
    [t],
  );

  const createStudentService = useCallback(
    async (
      payload: Partial<StudentFormData>,
    ): Promise<CreateStudentApi["response"]> => {
      try {
        // Convert IDs to numbers
        const numericIds = convertIdsToNumber(payload, [
          "faculty_id",
          "major_id",
          "training_program_id",
          "nominal_class_id",
          "academic_year_id",
        ]);

        // Format dates to ISO
        const formattedData = {
          ...numericIds,
          date_of_birth: formatDateToISO(payload.date_of_birth),
          enrollment_date: formatDateToISO(payload.enrollment_date),
          expected_graduation_date: formatDateToISO(
            payload.expected_graduation_date,
          ),
          actual_graduation_date: formatDateToISO(
            payload.actual_graduation_date,
          ),
          identity_card_issue_date: formatDateToISO(
            payload.identity_card_issue_date,
          ),
        };

        // Remove empty values
        const cleanedData = removeEmptyValues(formattedData);

        const body: CreateStudentApi["request"] = {
          students: [cleanedData as any],
        };

        const res = await StudentApi.createStudent(body);

        if (res.data?.failed_items && res.data.failed_items.length > 0) {
          const error = res.data.failed_items[0].message;
          toast.error(error);
          return res.data;
        }

        toast.success(
          t("management_user_page.student.add_modal.create_student_success") ||
            "Tạo sinh viên thành công",
        );
        return res.data;
      } catch (error: any) {
        console.error("Error in createStudentService:", error);
        const message = error.response?.data?.data?.failed_items?.[0]?.message;
        toast.error(
          message
            ? t(`management_user_page.student.add_modal.${message}`)
            : t(
                "management_user_page.student.add_modal.create_student_failed",
              ) || "Tạo sinh viên thất bại",
        );
        throw error;
      }
    },
    [t],
  );

  const updateStudentService = useCallback(
    async (
      payload: Partial<UpdateStudentApi["request"]>,
    ): Promise<UpdateStudentApi["response"]> => {
      try {
        // Convert IDs to numbers if present
        const numericIds = convertIdsToNumber(payload, [
          "faculty_id",
          "major_id",
          "training_program_id",
          "nominal_class_id",
          "academic_year_id",
        ]);

        // Format dates to ISO if present
        const formattedData = {
          ...numericIds,
          ...(payload.date_of_birth && {
            date_of_birth: formatDateToISO(payload.date_of_birth),
          }),
          ...(payload.enrollment_date && {
            enrollment_date: formatDateToISO(payload.enrollment_date),
          }),
          ...(payload.expected_graduation_date && {
            expected_graduation_date: formatDateToISO(
              payload.expected_graduation_date,
            ),
          }),
          ...(payload.actual_graduation_date && {
            actual_graduation_date: formatDateToISO(
              payload.actual_graduation_date,
            ),
          }),
          ...(payload.identity_card_issue_date && {
            identity_card_issue_date: formatDateToISO(
              payload.identity_card_issue_date,
            ),
          }),
        };

        const res = await StudentApi.updateStudent(
          formattedData as UpdateStudentApi["request"],
        );
        toast.success(
          t("management_user_page.student.toast.update_success") ||
            "Cập nhật sinh viên thành công",
        );
        return res;
      } catch (error: any) {
        console.error("Error in updateStudentService:", error);
        toast.error(
          error.message ||
            t("management_user_page.student.update_failed") ||
            "Cập nhật sinh viên thất bại",
        );
        throw error;
      }
    },
    [t],
  );

  const deleteStudentService = useCallback(
    async (
      payload: DeleteStudentApi["request"],
    ): Promise<DeleteStudentApi["response"]> => {
      try {
        const res = await StudentApi.deleteStudent(payload);
        toast.success(
          t("management_user_page.student.toast.delete_success") ||
            "Xóa sinh viên thành công",
        );
        return res;
      } catch (error: any) {
        console.error("Error in deleteStudentService:", error);
        toast.error(
          t("management_user_page.student.toast.delete_failed") ||
            "Xóa sinh viên thất bại",
        );
        throw error;
      }
    },
    [t],
  );

  const deleteMultipleStudentService = async (
    studentIds: number[],
  ): Promise<void> => {
    try {
      await Promise.all(
        studentIds.map(async (studentId) => {
          // Call API directly without toast notification
          const res = await StudentApi.deleteStudent({
            student_id: studentId,
          });
          return res;
        }),
      );
      toast.success(
        t("management_user_page.student.toast.bulk_delete_success") ||
          "Xóa các sinh viên thành công",
      );
    } catch (error) {
      console.error("Error in deleteMultipleStudentService:", error);
      toast.error(
        t("management_user_page.student.toast.bulk_delete_error") ||
          "Xóa các sinh viên thất bại",
      );
      throw error;
    }
  };

  return {
    createStudentService,
    updateStudentService,
    deleteStudentService,
    deleteMultipleStudentService,
    getDetailStudentService,
  };
}
