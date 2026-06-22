import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { gradeAppealsApi, type GradeAppeal } from "@/apis/modules/grade_appeals";

type FormValues = {
  approve: "true" | "false";
  new_score: number | "";
  note: string;
};

interface Props {
  open: boolean;
  onClose: () => void;
  appeal: GradeAppeal | null;
}

export default function ReviewAppealModal({ open, onClose, appeal }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: { approve: "true", new_score: "", note: "" },
  });

  const approveValue = watch("approve");

  const reviewMutation = useMutation({
    mutationFn: (body: any) =>
      gradeAppealsApi.review(appeal!.id, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["grade_appeals"] });
      reset();
      onClose();
      toast.success(
        t("academic_ops.grade_appeals.toast.review_success", "Xử lý phúc khảo thành công"),
      );
    },
    onError: () => {
      toast.error(
        t("academic_ops.grade_appeals.toast.review_error", "Xử lý phúc khảo thất bại"),
      );
    },
  });

  const handleFormSubmit = (data: FormValues) => {
    const body: any = {
      approve: data.approve === "true",
      note: data.note,
    };
    if (data.approve === "true" && data.new_score !== "") {
      body.new_score = Number(data.new_score);
    }
    reviewMutation.mutate(body);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!appeal) return null;

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.grade_appeals.review_modal.title", "Xử lý phúc khảo")}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
            {t("academic_ops.grade_appeals.review_modal.cancel", "Hủy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="review-appeal-form"
            disabled={isSubmitting || reviewMutation.isPending}
          >
            {reviewMutation.isPending
              ? t("academic_ops.grade_appeals.review_modal.processing", "Đang xử lý...")
              : t("academic_ops.grade_appeals.review_modal.confirm", "Xác nhận")}
          </UniButton>
        </div>
      }
    >
      <form id="review-appeal-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {/* Appeal info */}
            <div className="dark:bg-dark-700 rounded-lg bg-gray-50 p-3 text-sm">
              <p className="dark:text-dark-200 font-medium text-gray-700">
                {t("academic_ops.grade_appeals.review_modal.appeal_reason", "Lý do phúc khảo:")}
              </p>
              <p className="dark:text-dark-300 mt-1 text-gray-600">{appeal.reason}</p>
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.grade_appeals.fields.decision", "Quyết định")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="approve"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "academic_ops.grade_appeals.fields.decision_placeholder",
                      "Chọn quyết định",
                    )}
                    options={[
                      {
                        value: "true",
                        label: t("academic_ops.grade_appeals.fields.approve", "Chấp nhận"),
                      },
                      {
                        value: "false",
                        label: t("academic_ops.grade_appeals.fields.reject", "Từ chối"),
                      },
                    ]}
                    value={value}
                    onChange={(v) => onChange(v as "true" | "false")}
                  />
                )}
              />
            </div>

            {approveValue === "true" && (
              <div>
                <UniInputForm
                  label={t("academic_ops.grade_appeals.fields.new_score", "Điểm mới (nếu có)")}
                  type="number"
                  placeholder="0"
                  error={errors.new_score?.message}
                  {...register("new_score", {
                    min: {
                      value: 0,
                      message: t(
                        "academic_ops.grade_appeals.validation.score_min",
                        "Điểm phải từ 0",
                      ) as string,
                    },
                    max: {
                      value: 10,
                      message: t(
                        "academic_ops.grade_appeals.validation.score_max",
                        "Điểm tối đa là 10",
                      ) as string,
                    },
                  })}
                />
              </div>
            )}

            <div>
              <UniInputForm
                label={t("academic_ops.grade_appeals.fields.note", "Ghi chú xử lý")}
                type="text"
                placeholder={t(
                  "academic_ops.grade_appeals.fields.note_placeholder",
                  "Ghi chú (nếu có)",
                )}
                error={errors.note?.message}
                {...register("note")}
              />
            </div>
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
