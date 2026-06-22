import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { forwardRef, Ref, useImperativeHandle, useState } from "react";

import useManageStudent from "../hooks/useManageStudent";
import { Student } from "@/apis/modules/students";
import {
  AccountSection,
  PersonalSection,
  GuardianSection,
  AcademicSection,
  NotesSection,
} from "./sections";
import UniFormSection from "@/components/shared/UniFormSection";
import { StudentFormData } from "../../types";

// ================================
// TYPES & INTERFACES
// ================================

interface AddStudentModalRef {
  showModal: () => void;
  hideModal: () => void;
}

interface AddStudentModalProps {
  onSuccess?: (student: Student) => void;
}

const defaultValues: Partial<StudentFormData> = {
  // Account Information
  username: "sinhvien001",
  password: "123456",
  role: "student",
  account_status: "active",

  // Personal Information
  fullname: "Nguyễn Văn A",
  date_of_birth: "2000-03-15",
  ministry_id: "BGD001",
  identity_card: "079085001234",
  gender: "male",
  identity_card_issue_date: "2020-01-15",
  identity_card_issue_place: "Công an TP. Hồ Chí Minh",
  phone: "0901234567",
  email: "nguyenvana@student.university.edu.vn",
  ethnicity: "Kinh",
  nationality: "Việt Nam",
  religion: "Không",
  address: "123 Nguyễn Văn Linh",
  ward: "phuong_1",
  province: "hcm",
  description: "Sinh viên chăm chỉ, tích cực tham gia các hoạt động",

  // Guardian Information
  father_name: "Nguyễn Văn B",
  father_phone: "0901234568",
  father_occupation: "Công nhân",
  mother_name: "Trần Thị C",
  mother_phone: "0901234569",
  mother_occupation: "Giáo viên",
  guardian_name: "Nguyễn Văn D",
  guardian_phone: "0901234570",
  guardian_relationship: "Anh trai",
  guardian_address: "456 Lê Văn Việt",

  // Academic Information
  admission_method: "xet_tuyen",
  admission_quota: "dai_tra",
  enrollment_date: "2020-09-01",
  expected_graduation_date: "2024-06-30",
  total_credits_earned: 120,
  total_credits_required: 150,
  gpa: 3.5,
  academic_status: "active",
  student_type: "regular",
  enrollment_type: "first_time",

  // System fields
  notes: "Sinh viên có tiềm năng trong lĩnh vực lập trình",
  status: "active",
};

// ================================
// MAIN COMPONENT
// ================================
function AddStudentModal(
  { onSuccess }: AddStudentModalProps,
  ref: Ref<AddStudentModalRef>,
) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { createStudentService } = useManageStudent();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<StudentFormData>({
    defaultValues: defaultValues,
  });

  useImperativeHandle(ref, () => ({
    showModal,
    hideModal,
  }));

  const showModal = () => {
    setVisible(true);
    setIsLoading(false);
  };

  const hideModal = () => {
    setVisible(false);
  };

  const handleClose = () => {
    reset();
    hideModal();
  };

  const onSubmit = async (data: StudentFormData) => {
    setIsLoading(true);
    try {
      const res = await createStudentService(data);
      if (res?.students && res.students.length > 0) {
        handleClose();
        onSuccess?.(res.students[0]);
      }
    } catch (error: any) {
      console.error("Error in AddStudentModal#onSubmit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <UniModal
      open={visible}
      onClose={handleClose}
      titleText={t("management_user_page.student.add_modal.title")}
      size="xl"
      footer={
        <div className="w-full">
          {errors && (
            <div className="mb-2 text-center text-red-500">
              {Object.values(errors)
                .map((error) => error?.message)
                .join(", ")}
            </div>
          )}
          <div className="flex w-full items-center gap-3">
            <UniButton
              variant="outline"
              onClick={handleClose}
              className="w-36"
              type="button"
              disabled={isSubmitting || isLoading}
            >
              {t("common.cancel")}
            </UniButton>
            <UniButton
              variant="primary"
              className="w-full flex-1"
              type="submit"
              form="add-student-form"
              disabled={isSubmitting || isLoading}
              onClick={handleSubmit(onSubmit)}
            >
              {isSubmitting || isLoading
                ? t("common.creating")
                : t("common.create")}
            </UniButton>
          </div>
        </div>
      }
    >
      <div className="max-h-[70vh] overflow-y-auto">
        <UniFormSection>
          <AccountSection
            register={register}
            errors={errors}
            control={control}
          />
          <PersonalSection
            register={register}
            control={control}
            errors={errors}
          />
          <GuardianSection
            register={register}
            control={control}
            errors={errors}
          />
          <AcademicSection
            register={register}
            control={control}
            errors={errors}
            setValue={setValue}
          />
          <NotesSection control={control} errors={errors} />
        </UniFormSection>
      </div>
    </UniModal>
  );
}

export default forwardRef(AddStudentModal);
