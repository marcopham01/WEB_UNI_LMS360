import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { GradeScale, gradeScalesApi } from "@/apis/modules/grade_scales";
import { useState } from "react";

type FormValues = {
  min_score: number;
  max_score: number;
  letter: string;
  grade_point: number;
  is_pass: boolean;
  counts_gpa: boolean;
  order_no: number;
};

interface Props {
  open: boolean;
  onClose: () => void;
  item?: GradeScale | null;
  mode: "add" | "edit";
}

export default function GradeScaleModal({ open, onClose, item, mode }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showExitWarning, setShowExitWarning] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      min_score: 0,
      max_score: 10,
      letter: "",
      grade_point: 0,
      is_pass: false,
      counts_gpa: true,
      order_no: 1,
    },
  });

  useEffect(() => {
    if (item && mode === "edit") {
      reset({
        min_score: item.min_score,
        max_score: item.max_score,
        letter: item.letter,
        grade_point: item.grade_point,
        is_pass: item.is_pass,
        counts_gpa: item.counts_gpa,
        order_no: item.order_no,
      });
    } else {
      reset({
        min_score: 0,
        max_score: 10,
        letter: "",
        grade_point: 0,
        is_pass: false,
        counts_gpa: true,
        order_no: 1,
      });
    }
  }, [item, mode, reset, open]);

  const mutation = useMutation({
    mutationFn: (body: Partial<GradeScale>) =>
      mode === "add"
        ? gradeScalesApi.create(body)
        : gradeScalesApi.update(item!.id, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["grade_scales"] });
      toast.success(
        mode === "add"
          ? t("academic_ops.grade_scales.toast.create_success", "Them thang diem thanh cong")
          : t("academic_ops.grade_scales.toast.update_success", "Cap nhat thang diem thanh cong"),
      );
      handleClose();
    },
    onError: () => {
      toast.error(
        mode === "add"
          ? t("academic_ops.grade_scales.toast.create_error", "Them thang diem that bai")
          : t("academic_ops.grade_scales.toast.update_error", "Cap nhat that bai"),
      );
    },
  });

  const handleClose = () => {
    if (isDirty && !mutation.isSuccess) {
      setShowExitWarning(true);
    } else {
      reset();
      onClose();
    }
  };

  const onSubmit = (data: FormValues) => {
    mutation.mutate({
      ...data,
      min_score: Number(data.min_score),
      max_score: Number(data.max_score),
      grade_point: Number(data.grade_point),
      order_no: Number(data.order_no),
    });
  };

  const boolOptions = [
    { value: "true", label: t("academic_ops.common.yes", "Co") },
    { value: "false", label: t("academic_ops.common.no", "Khong") },
  ];

  const titleText =
    mode === "add"
      ? t("academic_ops.grade_scales.add_modal.title", "Them thang diem")
      : t("academic_ops.grade_scales.edit_modal.title", "Chinh sua thang diem");

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={titleText}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
            {t("academic_ops.common.cancel", "Huy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="grade-scale-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Dang luu...")
              : t("academic_ops.common.save", "Luu")}
          </UniButton>
        </div>
      }
    >
      <form id="grade-scale-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-2 gap-4">
            <UniInputForm
              label={t("academic_ops.grade_scales.form.letter.label", "Xep loai (A, B, C...)")}
              required
              type="text"
              placeholder="A+"
              error={errors.letter?.message}
              {...register("letter", {
                required: t("academic_ops.grade_scales.form.letter.required", "Vui long nhap xep loai") as string,
                maxLength: { value: 5, message: t("academic_ops.grade_scales.form.letter.max", "Toi da 5 ky tu") as string },
              })}
            />

            <UniInputForm
              label={t("academic_ops.grade_scales.form.order_no.label", "Thu tu")}
              required
              type="number"
              placeholder="1"
              error={errors.order_no?.message}
              {...register("order_no", {
                required: t("academic_ops.grade_scales.form.order_no.required", "Vui long nhap thu tu") as string,
                valueAsNumber: true,
              })}
            />

            <UniInputForm
              label={t("academic_ops.grade_scales.form.min_score.label", "Diem toi thieu")}
              required
              type="number"
              placeholder="0"
              error={errors.min_score?.message}
              {...register("min_score", {
                required: t("academic_ops.grade_scales.form.min_score.required", "Vui long nhap diem toi thieu") as string,
                valueAsNumber: true,
              })}
            />

            <UniInputForm
              label={t("academic_ops.grade_scales.form.max_score.label", "Diem toi da")}
              required
              type="number"
              placeholder="10"
              error={errors.max_score?.message}
              {...register("max_score", {
                required: t("academic_ops.grade_scales.form.max_score.required", "Vui long nhap diem toi da") as string,
                valueAsNumber: true,
              })}
            />

            <UniInputForm
              label={t("academic_ops.grade_scales.form.grade_point.label", "Diem he 4")}
              required
              type="number"
              step="0.1"
              placeholder="4.0"
              error={errors.grade_point?.message}
              {...register("grade_point", {
                required: t("academic_ops.grade_scales.form.grade_point.required", "Vui long nhap diem chu") as string,
                valueAsNumber: true,
              })}
            />

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.grade_scales.form.is_pass.label", "Dat / Truot")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="is_pass"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("academic_ops.grade_scales.form.is_pass.placeholder", "Chon")}
                    options={boolOptions}
                    value={value ? "true" : "false"}
                    onChange={(v) => onChange(v === "true")}
                  />
                )}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.grade_scales.form.counts_gpa.label", "Tinh GPA")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="counts_gpa"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("academic_ops.grade_scales.form.counts_gpa.placeholder", "Chon")}
                    options={boolOptions}
                    value={value ? "true" : "false"}
                    onChange={(v) => onChange(v === "true")}
                  />
                )}
              />
            </div>
          </div>
        </UniFormSection>
      </form>

      <ExitWarningModal
        open={showExitWarning}
        onClose={() => setShowExitWarning(false)}
        onConfirm={() => {
          setShowExitWarning(false);
          reset();
          onClose();
        }}
      />
    </UniModal>
  );
}
