import { Page } from "@/components/shared/Page";
import { useParams, useNavigate, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import { Student } from "@/apis/modules/students";
import useManageStudent from "./hooks/useManageStudent";
import {
  AccountSection,
  PersonalSection,
  GuardianSection,
  AcademicSection,
  NotesSection,
} from "./components/sections";
import { Button } from "@/components/ui";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import UniFormSection from "@/components/shared/UniFormSection";
import { StudentFormData } from "../types";
import { BackButton } from "@/components/shared/BackButton";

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

export default function StudentDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const { getDetailStudentService, updateStudentService } = useManageStudent();

  // Form setup
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<StudentFormData>({
    defaultValues: {
      username: "",
      password: "",
      role: "student",
      account_status: "active",
      fullname: "",
      date_of_birth: "",
      code: "",
      ministry_id: "",
      identity_card: "",
      gender: "male",
      identity_card_issue_date: "",
      identity_card_issue_place: "",
      phone: "",
      email: "",
      ethnicity: "Kinh",
      nationality: "Việt Nam",
      religion: "Không",
      address: "",
      ward: "phuong_1",
      province: "hcm",
      description: "",
      guardian_name: "",
      guardian_phone: "",
      faculty_id: 0,
      major_id: 0,
      training_program_id: 0,
      academic_year_id: 0,
      nominal_class_id: 0,
      enrollment_date: "",
      expected_graduation_date: "",
      actual_graduation_date: "",
      academic_status: "active",
      gpa: 0,
      total_credits_earned: 0,
      total_credits_required: 0,
      notes: "",
      status: "active",
    },
  });

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!id) {
        setError("Không tìm thấy ID sinh viên");
        setIsLoading(false);
        return;
      }

      try {
        const studentId = parseInt(id);
        if (isNaN(studentId)) {
          setError("ID sinh viên không hợp lệ");
          setIsLoading(false);
          return;
        }

        const data = await getDetailStudentService(studentId);
        setStudent(data);

        // Reset form with fetched data
        reset({
          // Real login username from BE; fall back to email until the BE that
          // returns `username` is deployed.
          username: data.username || data.email || `User ID: ${data.user_id}`,
          password: "********",
          role: "student",
          account_status: "active",
          fullname: data.fullname || "",
          date_of_birth: formatDateForInput(data.date_of_birth),
          code: data.code || "",
          ministry_id: "",
          identity_card: data.identity_card || "",
          gender: (data.gender as "male" | "female" | "other") || "male",
          identity_card_issue_date: formatDateForInput(
            data.identity_card_issue_date,
          ),
          identity_card_issue_place: data.identity_card_issue_place || "",
          phone: data.phone || "",
          email: data.email || "",
          ethnicity: data.ethnicity || "Kinh",
          nationality: data.nationality || "Việt Nam",
          religion: data.religion || "Không",
          address: data.address || "",
          ward: "",
          province: "",
          description: "",
          guardian_name: data.guardian_name || "",
          guardian_phone: data.guardian_phone || "",
          father_name: data.father_name || "",
          father_phone: data.father_phone || "",
          father_occupation: data.father_occupation || "",
          mother_name: data.mother_name || "",
          mother_phone: data.mother_phone || "",
          mother_occupation: data.mother_occupation || "",
          guardian_address: data.guardian_address || "",
          guardian_relationship: data.guardian_relationship || "",
          faculty_id: data.faculty_id || 0,
          major_id: data.major_id || 0,
          training_program_id: data.training_program_id || 0,
          academic_year_id: data.academic_year_id || 0,
          nominal_class_id: data.nominal_class_id || 0,
          enrollment_date: formatDateForInput(data.enrollment_date),
          expected_graduation_date: formatDateForInput(
            data.expected_graduation_date,
          ),
          actual_graduation_date: formatDateForInput(
            data.actual_graduation_date,
          ),
          academic_status: data.academic_status || "active",
          gpa: data.gpa || 0,
          total_credits_earned: data.total_credits_earned || 0,
          total_credits_required: data.total_credits_required || 0,
          student_type: data.student_type,
          enrollment_type: data.enrollment_type,
          admission_method: data.admission_method,
          admission_quota: data.admission_quota,
          notes: data.notes || "",
          status: data.status || "active",
        });
      } catch (error) {
        console.error("Error fetching student detail:", error);
        setError("Không thể tải thông tin sinh viên");
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [id, getDetailStudentService]);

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
      `/management-user/student/detail/${id}?${newSearchParams.toString()}`,
      { replace: true },
    );
  };

  const handleCancel = () => {
    setIsEditMode(false);
    // Remove edit mode from URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete("mode");
    navigate(
      `/management-user/student/detail/${id}?${newSearchParams.toString()}`,
      { replace: true },
    );

    // Reset form to original data
    if (student) {
      reset({
        username: student.username || student.email || `User ID: ${student.user_id}`,
        password: "********",
        role: "student",
        account_status: "active",
        fullname: student.fullname || "",
        date_of_birth: formatDateForInput(student.date_of_birth),
        code: student.code || "",
        ministry_id: "",
        identity_card: student.identity_card || "",
        gender: (student.gender as "male" | "female" | "other") || "male",
        identity_card_issue_date: formatDateForInput(
          student.identity_card_issue_date,
        ),
        identity_card_issue_place: student.identity_card_issue_place || "",
        phone: student.phone || "",
        email: student.email || "",
        ethnicity: student.ethnicity || "Kinh",
        nationality: student.nationality || "Việt Nam",
        religion: student.religion || "Không",
        address: student.address || "",
        ward: "",
        province: "",
        description: "",
        guardian_name: student.guardian_name || "",
        guardian_phone: student.guardian_phone || "",
        father_name: student.father_name || "",
        father_phone: student.father_phone || "",
        father_occupation: student.father_occupation || "",
        mother_name: student.mother_name || "",
        mother_phone: student.mother_phone || "",
        mother_occupation: student.mother_occupation || "",
        guardian_address: student.guardian_address || "",
        guardian_relationship: student.guardian_relationship || "",
        faculty_id: student.faculty_id || 0,
        major_id: student.major_id || 0,
        training_program_id: student.training_program_id || 0,
        academic_year_id: student.academic_year_id || 0,
        nominal_class_id: student.nominal_class_id || 0,
        enrollment_date: formatDateForInput(student.enrollment_date),
        expected_graduation_date: formatDateForInput(
          student.expected_graduation_date,
        ),
        actual_graduation_date: formatDateForInput(
          student.actual_graduation_date,
        ),
        academic_status: student.academic_status || "active",
        gpa: student.gpa || 0,
        total_credits_earned: student.total_credits_earned || 0,
        total_credits_required: student.total_credits_required || 0,
        student_type: student.student_type,
        enrollment_type: student.enrollment_type,
        admission_method: student.admission_method,
        admission_quota: student.admission_quota,
        notes: student.notes || "",
        status: student.status || "active",
      });
    }
  };

  const handleSave = async (data: StudentFormData) => {
    if (!student) {
      console.error("No student data available for update");
      return;
    }

    setIsSaving(true);
    try {
      const updateData = {
        student_id: student.id,
        ...data,
        // Remove password field if it's the masked version
        password: data.password === "********" ? undefined : data.password,
      };

      console.log("Updating student with data:", updateData);
      await updateStudentService(updateData);
      setIsEditMode(false);

      // Remove edit mode from URL
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("mode");
      navigate(
        `/management-user/student/detail/${id}?${newSearchParams.toString()}`,
        { replace: true },
      );

      // Optionally refresh data
      window.location.reload();
    } catch (error) {
      console.error("Error updating student:", error);
      // Error handling is already done in updateStudentService
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Page title={t("management_user_page.student.information")}>
        <div className="flex items-center justify-center py-8">
          <div className="text-sm text-gray-500">{t("common.loading")}</div>
        </div>
      </Page>
    );
  }

  if (error || !student) {
    return (
      <Page title={t("management_user_page.student.information")}>
        <div className="flex flex-col items-center justify-center py-8">
          <div className="mb-4 text-sm text-red-500">
            {error || t("management_user_page.student.information_not_found")}
          </div>
          <BackButton />
        </div>
      </Page>
    );
  }

  return (
    <Page title={`Chi tiết sinh viên - ${student.fullname || student.code}`}>
      <BackButton className="mb-6" />
      <div className="rounded-xl bg-white p-6 shadow">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            {t("management_user_page.student.information")}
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
                  onClick={handleSubmit(handleSave)}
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
          <form onSubmit={handleSubmit(handleSave)} className="space-y-6">
            <AccountSection
              register={register}
              control={control}
              errors={errors}
              disabled={!isEditMode}
            />
            <PersonalSection
              register={register}
              control={control}
              errors={errors}
              disabled={!isEditMode}
            />
            <GuardianSection
              register={register}
              control={control}
              errors={errors}
              disabled={!isEditMode}
            />
            <AcademicSection
              register={register}
              control={control}
              errors={errors}
              setValue={setValue}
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
