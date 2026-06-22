import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import UniFormSection from "@/components/shared/UniFormSection";
import type { ScoreComponent } from "@/apis/modules/score_components";

type FormValues = {
  code: string;
  name: string;
  weight: string;
  max_score: string;
  is_final: boolean;
  floor_score: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  item?: ScoreComponent | null;
  onSubmit: (data: Partial<ScoreComponent>) => Promise<void>;
  isPending: boolean;
};

export default function ScoreComponentFormModal({ open, onClose, item, onSubmit, isPending }: Props) {
  const { t } = useTranslation();
  const isEdit = !!item;
  const [showExitWarning, setShowExitWarning] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: { code: "", name: "", weight: "", max_score: "", is_final: false, floor_score: "" },
  });

  useEffect(() => {
    if (item) {
      reset({
        code: item.code ?? "",
        name: item.name ?? "",
        weight: String(item.weight ?? ""),
        max_score: String(item.max_score ?? ""),
        is_final: item.is_final ?? false,
        floor_score: String(item.floor_score ?? ""),
      });
    } else {
      reset({ code: "", name: "", weight: "", max_score: "", is_final: false, floor_score: "" });
    }
  }, [item, reset]);

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({
      code: values.code.trim(),
      name: values.name.trim(),
      weight: Number(values.weight),
      max_score: Number(values.max_score),
      is_final: values.is_final,
      floor_score: Number(values.floor_score),
    });
    reset();
    onClose();
  };

  const handleClose = () => {
    if (isDirty && !isPending) {
      setShowExitWarning(true);
    } else {
      reset();
      onClose();
    }
  };

  return (
    <>
      <UniModal
        open={open}
        onClose={handleClose}
        titleText={
          isEdit
            ? t("academic_ops.score_components.edit_modal.title", "Sửa đầu điểm")
            : t("academic_ops.score_components.add_modal.title", "Thêm đầu điểm")
        }
        size="lg"
        footer={
          <div className="flex w-full items-center gap-3">
            <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
              {t("academic_ops.common.cancel", "Hủy")}
            </UniButton>
            <UniButton
              variant="primary"
              className="w-full flex-1"
              type="submit"
              form="score-component-form"
              disabled={isPending}
            >
              {isPending
                ? t("academic_ops.common.saving", "Đang lưu...")
                : isEdit
                  ? t("academic_ops.common.save", "Lưu")
                  : t("academic_ops.common.create", "Tạo mới")}
            </UniButton>
          </div>
        }
      >
        <form id="score-component-form" onSubmit={handleSubmit(handleFormSubmit)}>
          <UniFormSection>
            <div className="grid grid-cols-1 gap-4">
              <UniInputForm
                label={t("academic_ops.score_components.fields.code", "Mã đầu điểm")}
                required
                type="text"
                placeholder="VD: QT, GK, CK"
                error={errors.code?.message}
                {...register("code", {
                  required: t("academic_ops.score_components.errors.code_required", "Mã không được trống") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.score_components.fields.name", "Tên đầu điểm")}
                required
                type="text"
                placeholder={t("academic_ops.score_components.fields.name_placeholder", "VD: Điểm quá trình")}
                error={errors.name?.message}
                {...register("name", {
                  required: t("academic_ops.score_components.errors.name_required", "Tên không được trống") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.score_components.fields.weight", "Trọng số (%)")}
                required
                type="number"
                placeholder="VD: 30"
                error={errors.weight?.message}
                {...register("weight", {
                  required: t("academic_ops.score_components.errors.weight_required", "Nhập trọng số") as string,
                  min: { value: 0, message: "Tối thiểu 0" },
                  max: { value: 100, message: "Tối đa 100" },
                })}
              />

              <UniInputForm
                label={t("academic_ops.score_components.fields.max_score", "Điểm tối đa")}
                required
                type="number"
                placeholder="VD: 10"
                error={errors.max_score?.message}
                {...register("max_score", {
                  required: t("academic_ops.score_components.errors.max_score_required", "Nhập điểm tối đa") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.score_components.fields.floor_score", "Điểm sàn")}
                type="number"
                placeholder="VD: 4"
                error={errors.floor_score?.message}
                {...register("floor_score")}
              />

              <div className="flex items-center gap-3">
                <Controller
                  control={control}
                  name="is_final"
                  render={({ field: { value, onChange } }) => (
                    <input
                      type="checkbox"
                      id="is_final"
                      checked={value}
                      onChange={(e) => onChange(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                    />
                  )}
                />
                <label htmlFor="is_final" className="dark:text-dark-200 text-sm font-medium text-gray-700 cursor-pointer">
                  {t("academic_ops.score_components.fields.is_final", "Là điểm thi kết thúc học phần")}
                </label>
              </div>
            </div>
          </UniFormSection>
        </form>
      </UniModal>

      <ExitWarningModal
        open={showExitWarning}
        onClose={() => setShowExitWarning(false)}
        onConfirm={() => {
          setShowExitWarning(false);
          reset();
          onClose();
        }}
      />
    </>
  );
}
