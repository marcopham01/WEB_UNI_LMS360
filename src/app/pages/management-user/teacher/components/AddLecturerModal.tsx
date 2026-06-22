import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import UniModal from "@/components/shared/UniModal";
import {
  forwardRef,
  Ref,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";

import useManageLecturer from "../hooks/useManageLecturer";
import { Lecturer } from "@/apis/modules/lecturers";
import {
  AccountSection,
  PersonalSection,
  AcademicSection,
  NotesSection,
} from "./sections";
import { UniButton } from "@/components/shared/UniButton";
import UniFormSection from "@/components/shared/UniFormSection";
import { toast } from "sonner";
import { LecturerFormData } from "../../types";

// ================================
// TYPES & INTERFACES
// ================================

interface AddLecturerModalRef {
  showModal: () => void;
  hideModal: () => void;
}

interface AddLecturerModalProps {
  onSuccess?: (lecturer: Lecturer) => void;
}

const defaultValues: Partial<LecturerFormData> = {
  username: "nguyenvana",
  password: "123456",
  role: "teacher",
  account_status: "active",

  // Personal Information
  fullname: "Nguyễn Văn A",
  date_of_birth: "1985-03-15",
  employee_code: "GV001",
  ministry_id: "BGD001",
  identity_card: "079085001234",
  gender: "male",
  identity_card_issue_date: "2020-01-15",
  identity_card_issue_place: "Công an TP. Hồ Chí Minh",
  phone: "0901234567",
  email: "nguyenvana@university.edu.vn",
  working_status: "working",
  ethnicity: "Kinh",
  nationality: "Việt Nam",
  religion: "Không",
  address: "123 Nguyễn Văn Linh",
  ward: "phuong_1",
  province: "hcm",
  description: "Giảng viên có kinh nghiệm trong lĩnh vực công nghệ thông tin",

  // Academic Information
  specialization: "Khoa học máy tính",
  position: "Giảng viên",
  academic_title: "cn",
  academic_degree: "thac_si",
  employment_type: "chinh_thuc",
  status: "active",
  hire_date: "2020-09-01",
  teaching_experience: 5,
  certificates: "TOEIC 850, AWS Certified",
  subjects_taught: [
    "Lập trình cơ sở (CS101)",
    "Cấu trúc dữ liệu (CS102)",
    "Thuật toán (CS201)",
  ],

  notes: "Giảng viên tích cực tham gia các hoạt động nghiên cứu khoa học",
};

// const defaultValues: Partial<LecturerFormData> = {
//   role: "teacher",
//   account_status: 'active',
//   working_status: WORKING_STATUS.WORKING,
//   ethnicity: "Kinh",
//   nationality: "Việt Nam",
//   employment_type: 'chinh_thuc',
//   status: LECTURER_STATUS.ACTIVE,
//   academic_title: ACADEMIC_TITLES.CN,
//   academic_degree: ACADEMIC_DEGREES.CU_NHAN,
//   subjects_taught: [],
// };

// ================================
// MAIN COMPONENT
// ================================
function AddLecturerModal(
  { onSuccess }: AddLecturerModalProps,
  ref: Ref<AddLecturerModalRef>,
) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [newSubject, setNewSubject] = useState<string>("");

  const { createLecturerService } = useManageLecturer();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LecturerFormData>({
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
    setSubjects([]);
    setNewSubject("");
    hideModal();
  };

  const addSubject = () => {
    if (newSubject.trim() && !subjects.includes(newSubject.trim())) {
      setSubjects([...subjects, newSubject.trim()]);
      setNewSubject("");
    }
  };

  const removeSubject = (subjectToRemove: string) => {
    setSubjects(subjects.filter((subject) => subject !== subjectToRemove));
  };

  const onSubmit = async (data: LecturerFormData) => {
    setIsLoading(true);
    try {
      // Include subjects in the payload
      const lecturerData: Partial<LecturerFormData> = {
        ...data,
        subjects_taught: subjects,
      };

      const res = await createLecturerService(lecturerData);
      if (res.success_count > 0 && res.lecturers && res.lecturers[0]) {
        handleClose();
        onSuccess?.(res.lecturers[0]);
      }
    } catch (error: any) {
      console.error("Error in AddLecturerModal#onSubmit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <UniModal
      open={visible}
      onClose={handleClose}
      titleText={t("management_user_page.teacher.add_modal.title")}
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
              form="add-faculty-form"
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
          <AcademicSection
            register={register}
            control={control}
            errors={errors}
            subjects={subjects}
            newSubject={newSubject}
            setNewSubject={setNewSubject}
            addSubject={addSubject}
            removeSubject={removeSubject}
          />
          <NotesSection control={control} errors={errors} />
        </UniFormSection>
      </div>
    </UniModal>
  );
}

export default forwardRef(AddLecturerModal);
