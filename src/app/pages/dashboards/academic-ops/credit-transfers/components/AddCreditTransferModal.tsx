import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { creditTransfersApi } from "@/apis/modules/credit_transfers";
import type { UniSubject } from "@/apis/modules/uni_subjects";

type FormValues = {
  subject_id: number | "";
  source_desc: string;
  credits_recognized: number | "";
  decision_no: string;
  note: string;
};

interface Props {
  open: boolean;
  onClose: () => void;
  studentId: number;
  subjects: UniSubject[];
}

export default function AddCreditTransferModal({
  open,
  onClose,
  studentId,
  subjects,
}: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      subject_id: "",
      source_desc: "",
      credits_recognized: "",
      decision_no: "",
      note: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (body: any) => creditTransfersApi.create(studentId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["credit_transfers", studentId],
      });
      reset();
      onClose();
      toast.success(
        t("academic_ops.credit_transfers.toast.create_success", "Thêm công nhận tín chỉ thành công"),
      );
    },
    onError: () => {
      toast.error(
        t("academic_ops.credit_transfers.toast.create_error", "Thêm công nhận tín chỉ thất bại"),
      );
    },
  });

  const handleFormSubmit = (data: FormValues) => {
    createMutation.mutate({
      subject_id: Number(data.subject_id),
      source_desc: data.source_desc,
      credits_recognized: Number(data.credits_recognized),
      decision_no: data.decision_no,
      note: data.note,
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
      titleText={t(
        "academic_ops.credit_transfers.add_modal.title",
        "Thêm công nhận tín chỉ",
      )}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={handleClose}
            className="w-36"
            type="button"
          >
            {t("academic_ops.credit_transfers.add_modal.cancel", "Hủy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="add-credit-transfer-form"
            disabled={isSubmitting || createMutation.isPending}
          >
            {createMutation.isPending
              ? t("academic_ops.credit_transfers.add_modal.submit.creating", "Đang thêm...")
              : t("academic_ops.credit_transfers.add_modal.submit.create", "Thêm")}
          </UniButton>
        </div>
      }
    >
      <form id="add-credit-transfer-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.credit_transfers.fields.subject_id", "Môn học")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="subject_id"
                rules={{
                  required: t(
                    "academic_ops.credit_transfers.validation.subject_required",
                    "Vui lòng chọn môn học",
                  ) as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "academic_ops.credit_transfers.fields.subject_placeholder",
                      "Chọn môn học",
                    )}
                    options={subjects.map((s) => ({
                      value: s.id.toString(),
                      label: `${s.code} - ${s.name}`,
                    }))}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                  />
                )}
              />
              {errors.subject_id?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.subject_id.message}
                </div>
              )}
            </div>

            <div>
              <UniInputForm
                label={t(
                  "academic_ops.credit_transfers.fields.source_desc",
                  "Nơi công nhận / Nguồn gốc",
                )}
                required
                type="text"
                placeholder={t(
                  "academic_ops.credit_transfers.fields.source_desc_placeholder",
                  "VD: Trường Đại học ABC",
                )}
                error={errors.source_desc?.message}
                {...register("source_desc", {
                  required: t(
                    "academic_ops.credit_transfers.validation.source_required",
                    "Vui lòng nhập nơi công nhận",
                  ) as string,
                })}
              />
            </div>

            <div>
              <UniInputForm
                label={t(
                  "academic_ops.credit_transfers.fields.credits_recognized",
                  "Số tín chỉ công nhận",
                )}
                required
                type="number"
                placeholder="0"
                error={errors.credits_recognized?.message}
                {...register("credits_recognized", {
                  required: t(
                    "academic_ops.credit_transfers.validation.credits_required",
                    "Vui lòng nhập số tín chỉ",
                  ) as string,
                  min: {
                    value: 1,
                    message: t(
                      "academic_ops.credit_transfers.validation.credits_min",
                      "Số tín chỉ phải lớn hơn 0",
                    ) as string,
                  },
                })}
              />
            </div>

            <div>
              <UniInputForm
                label={t(
                  "academic_ops.credit_transfers.fields.decision_no",
                  "Số quyết định",
                )}
                required
                type="text"
                placeholder={t(
                  "academic_ops.credit_transfers.fields.decision_no_placeholder",
                  "VD: QĐ-123/2024",
                )}
                error={errors.decision_no?.message}
                {...register("decision_no", {
                  required: t(
                    "academic_ops.credit_transfers.validation.decision_required",
                    "Vui lòng nhập số quyết định",
                  ) as string,
                })}
              />
            </div>

            <div>
              <UniInputForm
                label={t("academic_ops.credit_transfers.fields.note", "Ghi chú")}
                type="text"
                placeholder={t(
                  "academic_ops.credit_transfers.fields.note_placeholder",
                  "Ghi chú thêm (nếu có)",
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
