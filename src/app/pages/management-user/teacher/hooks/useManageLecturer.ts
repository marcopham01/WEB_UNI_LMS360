import { useCallback } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  formatDateToISO,
  convertIdsToNumber,
  removeEmptyValues,
} from "../../utils/dataTransform";
import { LecturerFormData } from "../../types";
import { LecturersApi } from "@/apis/modules/lecturers";
import {
  CreateLecturerApi,
  UpdateLecturerApi,
  DeleteLecturerApi,
  GetLecturerDetailApi,
} from "@/apis/modules/lecturers";

// Normalize a date field to a valid ISO string, or omit it (undefined).
// An empty string is NOT a valid time: the BE binds these into *time.Time and
// rejects "" with a 400 "invalid request format". Returning undefined lets
// JSON.stringify drop the field entirely instead of sending "".
const isoOrOmit = (value?: string | null): string | undefined => {
  const iso = value ? formatDateToISO(value) : "";
  return iso || undefined;
};

// Coerce a value to a finite number, or return undefined so the field is
// omitted. The BE binds numeric fields into int/int64 and rejects an empty
// string ("") with a 400 "invalid request format".
const numberOrOmit = (value: unknown): number | undefined => {
  if (value === "" || value === null || value === undefined) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

// Trim a string to undefined when empty so optional/PATCH string fields are
// omitted rather than overwriting existing data with "".
const stringOrOmit = (value?: string | null): string | undefined =>
  value && String(value).trim() !== "" ? value : undefined;

export default function useManageLecturer() {
  const { t } = useTranslation();

  const getDetailLecturerService = useCallback(
    async (lecturerId: number): Promise<GetLecturerDetailApi["response"]> => {
      try {
        const res = await LecturersApi.getLecturerDetail({
          lecturer_id: lecturerId,
        });
        return res;
      } catch (error: any) {
        console.error("Error in getDetailLecturerService:", error);
        toast.error(
          t("management_user_page.teacher.get_detail_failed") ||
            "Không thể tải thông tin giảng viên",
        );
        throw error;
      }
    },
    [t],
  );

  const createLecturerService = useCallback(
    async (
      payload: Partial<LecturerFormData>,
    ): Promise<CreateLecturerApi["response"]> => {
      try {
        // Convert IDs to numbers
        const numericIds = convertIdsToNumber(payload, [
          "faculty_id",
          "major_id",
        ]);

        // Normalize dates to a valid ISO string, or omit them (see isoOrOmit):
        // an empty string would fail BE *time.Time binding with a 400.
        const formattedData = {
          ...numericIds,
          date_of_birth: isoOrOmit(payload.date_of_birth),
          hire_date: isoOrOmit(payload.hire_date),
          identity_card_issue_date: isoOrOmit(payload.identity_card_issue_date),
        };

        // Remove undefined/null values
        const cleanedData = removeEmptyValues(formattedData);

        const body: CreateLecturerApi["request"] = {
          lecturers: [cleanedData as any],
        };

        const res = await LecturersApi.createLecturer(body);

        if (res.failed_items && res.failed_items.length > 0) {
          const error = res.failed_items[0].message;
          toast.error(error);
          return res;
        }

        toast.success(
          t("management_user_page.teacher.add_modal.create_lecturer_success"),
        );
        return res;
      } catch (error: any) {
        console.error("Error in createLecturerService:", error);
        const message = error.response?.data?.data?.failed_items?.[0]?.message;
        toast.error(
          message
            ? t(`management_user_page.teacher.add_modal.${message}`)
            : t(
                "management_user_page.teacher.add_modal.create_lecturer_failed",
              ) || "Thêm giảng viên thất bại",
        );
        throw error;
      }
    },
    [t],
  );

  const updateLecturerService = useCallback(
    async (
      payload: Partial<UpdateLecturerApi["request"]>,
    ): Promise<UpdateLecturerApi["response"]> => {
      try {
        // Build the request explicitly with ONLY the fields the BE accepts,
        // each coerced to the correct type (or omitted). Previously the whole
        // form object was spread into the body, so any field left as "" — a
        // number input cleared to "", an unset date, etc. — was sent verbatim
        // and the BE rejected it ("" into int/int64/*time.Time) with a 400
        // "invalid request format". Whitelisting + coercing removes that whole
        // class of failures.
        const p = payload as Partial<UpdateLecturerApi["request"]>;
        const body: Record<string, unknown> = {
          lecturer_id: p.lecturer_id,
          role: "teacher",
          // Admin password reset. The page sends `undefined` when the field
          // still holds the masked sentinel ("********"), so stringOrOmit drops
          // it and a normal profile edit never overwrites the password. When the
          // admin types a new one, it is forwarded for the BE to re-hash.
          password: stringOrOmit(p.password),
          // numbers — omitted when empty/invalid
          faculty_id: numberOrOmit(p.faculty_id),
          major_id: numberOrOmit(p.major_id),
          teaching_experience: numberOrOmit(p.teaching_experience),
          // dates — valid ISO or omitted
          date_of_birth: isoOrOmit(p.date_of_birth),
          hire_date: isoOrOmit(p.hire_date),
          identity_card_issue_date: isoOrOmit(p.identity_card_issue_date),
          // strings — omitted when empty (PATCH: don't overwrite with "")
          employee_code: stringOrOmit(p.employee_code),
          position: stringOrOmit(p.position),
          specialization: stringOrOmit(p.specialization),
          certificates: stringOrOmit(p.certificates),
          notes: stringOrOmit(p.notes),
          identity_card: stringOrOmit(p.identity_card),
          academic_title: stringOrOmit(p.academic_title),
          academic_degree: stringOrOmit(p.academic_degree),
          employment_type: stringOrOmit(p.employment_type),
          status: stringOrOmit(p.status),
          // linked user profile fields (round-trip via lecturer update)
          fullname: stringOrOmit(p.fullname),
          email: stringOrOmit(p.email),
          phone: stringOrOmit(p.phone),
          gender: stringOrOmit(p.gender),
          address: stringOrOmit(p.address),
          ministry_id: stringOrOmit(p.ministry_id),
          description: stringOrOmit(p.description),
        };

        const res = await LecturersApi.updateLecturer(
          body as UpdateLecturerApi["request"],
        );
        toast.success(
          t("management_user_page.teacher.update_success") ||
            "Cập nhật giảng viên thành công",
        );
        return res;
      } catch (error: any) {
        console.error("Error in updateLecturerService:", error);
        toast.error(
          error.message ||
            t("management_user_page.teacher.update_failed") ||
            "Cập nhật giảng viên thất bại",
        );
        throw error;
      }
    },
    [t],
  );

  const deleteLecturerService = useCallback(
    async (
      payload: DeleteLecturerApi["request"],
    ): Promise<DeleteLecturerApi["response"]> => {
      try {
        const res = await LecturersApi.deleteLecturer(payload);
        toast.success(t("management_user_page.teacher.delete_success"));
        return res;
      } catch (error: any) {
        console.error("Error in deleteLecturerService:", error);
        toast.error(t("management_user_page.teacher.delete_failed"));
        throw error;
      }
    },
    [t],
  );

  const deleteMultipleLecturerService = useCallback(
    async (lecturerIds: number[]): Promise<void> => {
      try {
        await Promise.all(
          lecturerIds.map(async (lecturerId) => {
            // Call API directly without toast notification
            const res = await LecturersApi.deleteLecturer({
              lecturer_id: lecturerId,
            });
            return res;
          }),
        );
        toast.success(
          t("management_user_page.teacher.delete_multiple_success") ||
            "Xóa các giảng viên thành công",
        );
      } catch (error) {
        console.error("Error in deleteMultipleLecturerService:", error);
        toast.error(
          t("management_user_page.teacher.delete_multiple_failed") ||
            "Xóa các giảng viên thất bại",
        );
        throw error;
      }
    },
    [t],
  );

  return {
    createLecturerService,
    updateLecturerService,
    deleteLecturerService,
    deleteMultipleLecturerService,
    getDetailLecturerService,
  };
}
