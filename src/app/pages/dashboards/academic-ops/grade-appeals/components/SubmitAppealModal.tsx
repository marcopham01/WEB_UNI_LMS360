import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { gradeAppealsApi } from "@/apis/modules/grade_appeals";

type FormValues = {
  enrollment_id: number | "";
  reason: string;
};

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SubmitAppealModal({ open, onClose }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: { enrollment_id: "", reason: "" },
  });

  const createMutation = useMutation({
    mutationFn: (body: any) => gradeAppealsApi.create(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["grade_appeals"] });
      reset();
      onClose();
      toast.success(
        t("academic_ops.grade_appeals.toast.submit_success", "Nộp phúc khảo thành công"),
      );
    },
    onError: () => {
      toast.error(
        t("academic_ops.grade_appeals.toast.submit_error", "Nộp phúc khảo thất bại"),
      );
    },
  });

  const handleFormSubmit = (data: FormValues) => {
    createMutation.mutate({
      enrollment_id: Number(data.enrollment_id),
      reason: data.reason,
    });
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.grade_appeals.submit_modal.title", "Nộp phúc khảo điểm")}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
            {t("academic_ops.grade_appeals.submit_modal.cancel", "Hủy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="submit-appeal-form"
            disabled={isSubmitting || createMutation.isPending}
          >
            {createMutation.isPending
              ? t("academic_ops.grade_appeals.submit_modal.submitting", "Đang nộp...")
              : t("academic_ops.grade_appeals.submit_modal.submit", "Nộp phúc khảo")}
          </UniButton>
        </div>
      }
    >
      <form id="submit-appeal-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <UniInputForm
                label={t(
                  "academic_ops.grade_appeals.fields.enrollment_id",
                  "Mã đăng ký học phần (enrollment_id)",
                )}
                required
                type="number"
                placeholder="0"
                error={errors.enrollment_id?.message}
                {...register("enrollment_id", {
                  required: t(
                    "academic_ops.grade_appeals.validation.enrollment_required",
                    "Vui lòng nhập mã đăng ký học phần",
                  ) as string,
                })}
              />
            </div>
            <div>
              <UniInputForm
                label={t("academic_ops.grade_appeals.fields.reason", "Lý do phúc khảo")}
                required
                type="text"
                placeholder={t(
                  "academic_ops.grade_appeals.fields.reason_placeholder",
                  "Nhập lý do phúc khảo...",
                )}
                error={errors.reason?.message}
                {...register("reason", {
                  required: t(
                    "academic_ops.grade_appeals.validation.reason_required",
                    "Vui lòng nhập lý do phúc khảo",
                  ) as string,
                })}
              />
            </div>
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
