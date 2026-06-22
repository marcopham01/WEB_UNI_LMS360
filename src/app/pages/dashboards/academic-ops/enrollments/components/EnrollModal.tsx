import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import UniFormSection from "@/components/shared/UniFormSection";

type FormValues = {
  student_id: string;
};

type Props = {
  open: boolean;
  sectionId: number;
  onClose: () => void;
  onSubmit: (data: { student_id: number; course_section_id: number }) => Promise<void>;
  isPending: boolean;
};

export default function EnrollModal({ open, sectionId, onClose, onSubmit, isPending }: Props) {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { student_id: "" } });

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({ student_id: Number(values.student_id), course_section_id: sectionId });
    reset();
    onClose();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.enrollments.add_modal.title", "Đăng ký học phần cho sinh viên")}
      size="sm"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
            {t("academic_ops.common.cancel", "Hủy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="enroll-form"
            disabled={isPending}
          >
            {isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.enrollments.add_modal.submit", "Đăng ký")}
          </UniButton>
        </div>
      }
    >
      <form id="enroll-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <UniFormSection>
          <UniInputForm
            label={t("academic_ops.enrollments.fields.student_id", "Mã sinh viên (ID)")}
            required
            type="number"
            placeholder={t("academic_ops.enrollments.fields.student_id_placeholder", "Nhập ID sinh viên")}
            error={errors.student_id?.message}
            {...register("student_id", {
              required: t("academic_ops.enrollments.errors.student_required", "Nhập mã sinh viên") as string,
            })}
          />
        </UniFormSection>
      </form>
    </UniModal>
  );
}
