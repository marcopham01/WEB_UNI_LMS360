import { Page } from "@/components/shared/Page";
import { useParams, useNavigate, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { Lecturer } from "@/apis/modules/lecturers";
import useManageLecturer from "./hooks/useManageLecturer";
import {
  AccountSection,
  PersonalSection,
  AcademicSection,
  NotesSection,
} from "./components/sections";
import { Button } from "@/components/ui";
import { useForm, FieldErrors } from "react-hook-form";
import UniFormSection from "@/components/shared/UniFormSection";
import { useTranslation } from "react-i18next";
import { LecturerFormData } from "../types";
import { BackButton } from "@/components/shared/BackButton";
import { toast } from "sonner";

// Utility function to format date for date input
const formatDateForInput = (dateString: string | null | undefined): string => {
  if (!dateString) return "";

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";

    // Format as yyyy-MM-dd for date input
    return date.toISOString().split("T")[0];
  } catch (error) {
    console.error("Error formatting date:", error);
    return "";
  }
};

// Form data interface is now imported from shared types

export default function LecturerDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [lecturer, setLecturer] = useState<Lecturer | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const { getDetailLecturerService, updateLecturerService } =
    useManageLecturer();

  // Form setup
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LecturerFormData>({
    defaultValues: {
      username: "",
      password: "",
      role: "teacher",
      account_status: "active",
      fullname: "",
      date_of_birth: "",
      employee_code: "",
      ministry_id: "",
      identity_card: "",
      gender: "male",
      identity_card_issue_date: "",
      identity_card_issue_place: "",
      phone: "",
      email: "",
      working_status: "working",
      ethnicity: "Kinh",
      nationality: "Việt Nam",
      religion: "Không",
      address: "",
      ward: "phuong_1",
      province: "hcm",
      description: "",
      faculty_id: 0,
      major_id: 0,
      specialization: "",
      position: "",
      academic_title: "",
      academic_degree: "",
      employment_type: "",
      status: "active",
      hire_date: "",
      teaching_experience: 0,
      certificates: "",
      subjects_taught: [],
      notes: "",
    },
  });

  useEffect(() => {
    const fetchLecturerData = async () => {
      if (!id) {
        setError("Không tìm thấy ID giảng viên");
        setIsLoading(false);
        return;
      }

      try {
        const lecturerId = parseInt(id);
        if (isNaN(lecturerId)) {
          setError("ID giảng viên không hợp lệ");
          setIsLoading(false);
          return;
        }

        const data = await getDetailLecturerService(lecturerId);
        setLecturer(data);

        // Reset form with fetched data
        reset({
          // Real login username from BE; fall back to email/employee_code until
          // the BE that returns `username` is deployed.
          username: data.username || data.user_email || data.employee_code || "",
          password: "********",
          role: "teacher",
          account_status: "active",
          fullname: data.user_fullname || "",
          date_of_birth: formatDateForInput(data.user_birthday),
          employee_code: data.employee_code || "",
          ministry_id: data.ministry_id || "",
          identity_card: data.identity_card || "",
          gender: (data.user_gender as "male" | "female" | "other") || "male",
          identity_card_issue_date: formatDateForInput(
            data.identity_card_issue_date,
          ),
          identity_card_issue_place: "",
          phone: data.user_phone || "",
          email: data.user_email || "",
          working_status: "working",
          ethnicity: "Kinh",
          nationality: "Việt Nam",
          religion: "Không",
          address: data.user_address || "",
          ward: "phuong_1",
          province: "hcm",
          description: data.description || "",
          faculty_id: data.faculty_id || 0,
          major_id: data.major_id || 0,
          specialization: data.specialization || "",
          position: data.position || "",
          academic_title: data.academic_title || "",
          academic_degree: data.academic_degree || "",
          employment_type: data.employment_type || "",
          status: (data.status as "active" | "inactive") || "active",
          hire_date: formatDateForInput(data.hire_date),
          teaching_experience: data.teaching_experience || 0,
          certificates: data.certificates || "",
          subjects_taught: [],
          notes: data.notes || "",
        });
      } catch (error) {
        console.error("Error fetching lecturer detail:", error);
        setError("Không thể tải thông tin giảng viên");
      } finally {
        setIsLoading(false);
      }
    };

    fetchLecturerData();
  }, [id, getDetailLecturerService]);

  // Check for edit mode from URL params
  useEffect(() => {
    const mode = searchParams.get("mode");
    if (mode === "edit") {
      setIsEditMode(true);
    }
  }, [searchParams]);

  const handleEdit = () => {
    setIsEditMode(true);
    // Add edit mode to URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set("mode", "edit");
    navigate(
      `/management-user/teacher/detail/${id}?${newSearchParams.toString()}`,
      { replace: true },
    );
  };

  const handleCancel = () => {
    setIsEditMode(false);
    // Remove edit mode from URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete("mode");
    navigate(
      `/management-user/teacher/detail/${id}?${newSearchParams.toString()}`,
      { replace: true },
    );

    // Reset form to original data
    if (lecturer) {
      reset({
        username: lecturer.username || lecturer.user_email || lecturer.employee_code || "",
        password: "********",
        role: "teacher",
        account_status: "active",
        fullname: lecturer.user_fullname || "",
        date_of_birth: formatDateForInput(lecturer.user_birthday),
        employee_code: lecturer.employee_code || "",
        ministry_id: lecturer.ministry_id || "",
        identity_card: lecturer.identity_card || "",
        gender: (lecturer.user_gender as "male" | "female" | "other") || "male",
        identity_card_issue_date: formatDateForInput(
          lecturer.identity_card_issue_date,
        ),
        identity_card_issue_place: "",
        phone: lecturer.user_phone || "",
        email: lecturer.user_email || "",
        working_status: "working",
        ethnicity: "Kinh",
        nationality: "Việt Nam",
        religion: "Không",
        address: lecturer.user_address || "",
        ward: "phuong_1",
        province: "hcm",
        description: lecturer.description || "",
        faculty_id: lecturer.faculty_id || 0,
        major_id: lecturer.major_id || 0,
        specialization: lecturer.specialization || "",
        position: lecturer.position || "",
        academic_title: lecturer.academic_title || "",
        academic_degree: lecturer.academic_degree || "",
        employment_type: lecturer.employment_type || "",
        status: (lecturer.status as "active" | "inactive") || "active",
        hire_date: formatDateForInput(lecturer.hire_date),
        teaching_experience: lecturer.teaching_experience || 0,
        certificates: lecturer.certificates || "",
        subjects_taught: [],
        notes: lecturer.notes || "",
      });
    }
  };

  const handleInvalid = (fieldErrors: FieldErrors<LecturerFormData>) => {
    const messages = Object.values(fieldErrors)
      .map((err) => (err as any)?.message as string)
      .filter(Boolean);

    if (messages.length === 0) return;

    if (messages.length === 1) {
      toast.error(messages[0], { duration: 5000 });
    } else {
      toast.error(`Vui lòng điền đầy đủ ${messages.length} trường bắt buộc`, {
        description: messages.join(" • "),
        duration: 6000,
      });
    }
  };

  const handleSave = async (data: LecturerFormData) => {
    if (!lecturer) return;

    setIsSaving(true);
    try {
      const updateData = {
        lecturer_id: lecturer.id,
        ...data,
        // Remove password field if it's the masked version
        password: data.password === "********" ? undefined : data.password,
      };

      await updateLecturerService(updateData);
      setIsEditMode(false);

      // Remove edit mode from URL
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("mode");
      navigate(
        `/management-user/teacher/detail/${id}?${newSearchParams.toString()}`,
        { replace: true },
      );

      // Keep the form showing exactly what the user just submitted.
      // The BE only round-trips a subset of fields (UpdateLecturerRequest /
      // LecturerResponse omit identity_card, date_of_birth, ministry_id,
      // ethnicity, nationality, religion, ward, province, description, ...),
      // so re-fetching and resetting from BE would blank those fields.
      reset({ ...data, password: "********" });

      // Best-effort refresh of the cached lecturer so a later Edit → Cancel
      // reverts to BE truth. Does NOT touch the form fields above.
      try {
        const fresh = await getDetailLecturerService(parseInt(id!));
        setLecturer(fresh);
      } catch {
        // Ignore — the form already reflects the saved data.
      }
    } catch (error) {
      console.error("Error updating lecturer:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Page title={t("management_user_page.teacher.information")}>
        <div className="flex items-center justify-center py-8">
          <div className="text-sm text-gray-500">{t("common.loading")}</div>
        </div>
      </Page>
    );
  }

  if (error || !lecturer) {
    return (
      <Page title={t("management_user_page.teacher.information")}>
        <div className="flex flex-col items-center justify-center py-8">
          <div className="mb-4 text-sm text-red-500">
            {error || t("management_user_page.teacher.information_not_found")}
          </div>
          <BackButton />
        </div>
      </Page>
    );
  }

  return (
    <Page
      title={`Chi tiết giảng viên - ${lecturer.user_fullname || lecturer.employee_code}`}
    >
      <BackButton className="mb-6" />
      <div className="-primary rounded-xl bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            {t("management_user_page.teacher.information")}
          </h1>

          <div className="flex items-center gap-3">
            {!isEditMode ? (
              <Button
                onClick={handleEdit}
                className="bg-primary-500 hover:bg-primary-600 text-white"
              >
                {t("common.edit")}
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleCancel}
                  variant="outlined"
                  disabled={isSaving}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  onClick={handleSubmit(handleSave, handleInvalid)}
                  className="bg-primary-500 hover:bg-primary-600 text-white"
                  disabled={isSaving}
                >
                  {isSaving ? t("common.saving") : t("common.save")}
                </Button>
              </>
            )}
          </div>
        </div>

        <UniFormSection>
          <form onSubmit={handleSubmit(handleSave, handleInvalid)} className="space-y-6">
            <AccountSection
              register={register}
              control={control}
              errors={errors}
              disabled={!isEditMode}
              lockUsername
            />
            <PersonalSection
              register={register}
              control={control}
              errors={errors}
              disabled={!isEditMode}
            />
            <AcademicSection
              register={register}
              control={control}
              errors={errors}
              subjects={[]}
              newSubject=""
              setNewSubject={() => {}}
              addSubject={() => {}}
              removeSubject={() => {}}
              disabled={!isEditMode}
            />
            <NotesSection
              control={control}
              errors={errors}
              disabled={!isEditMode}
            />
          </form>
        </UniFormSection>
      </div>
    </Page>
  );
}
