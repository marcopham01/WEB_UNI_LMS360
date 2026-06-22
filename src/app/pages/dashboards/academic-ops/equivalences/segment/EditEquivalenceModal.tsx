import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import UniFormSection from "@/components/shared/UniFormSection";
import {
  SubjectEquivalence,
  subjectEquivalencesApi,
} from "@/apis/modules/subject_equivalences";

interface Props {
  open: boolean;
  onClose: () => void;
  item: SubjectEquivalence | null;
}

type FormValues = {
  direction: "one_way" | "two_way";
  note: string;
};

export default function EditEquivalenceModal({ open, onClose, item }: Props) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      direction: "one_way",
      note: "",
    },
  });

  useEffect(() => {
    if (item) {
      reset({
        direction: item.direction ?? "one_way",
        note: item.note ?? "",
      });
    }
  }, [item, reset]);

  const mutation = useMutation({
    mutationFn: (body: any) => subjectEquivalencesApi.update(item!.id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subject_equivalences_nested"] });
      handleClose();
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      direction: values.direction,
      note: values.note.trim(),
    });
  };

  const directionOptions = [
    { value: "one_way", label: t("academic_ops.equivalences.direction.one_way", "Một chiều") },
    { value: "two_way", label: t("academic_ops.equivalences.direction.two_way", "Hai chiều") },
  ];

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.equivalences.edit_modal.title", "Cập nhật học phần tương đương")}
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
            form="edit-equivalence-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.common.save", "Lưu")}
          </UniButton>
        </div>
      }
    >
      <form id="edit-equivalence-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {item && (
              <div className="dark:bg-dark-700 rounded-md bg-gray-50 p-3 text-sm">
                <span className="dark:text-dark-300 text-gray-500">
                  {t("academic_ops.equivalences.edit_modal.subject_label", "HP tương đương")}:{" "}
                </span>
                <span className="font-medium">
                  {item.equivalent_subject_code} — {item.equivalent_subject_name}
                </span>
              </div>
            )}

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.equivalences.add_modal.direction", "Chiều tương đương")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="direction"
                rules={{ required: t("academic_ops.equivalences.add_modal.direction_required", "Vui lòng chọn chiều") as string }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    options={directionOptions}
                    value={value}
                    onChange={(v) => onChange(v as "one_way" | "two_way")}
                  />
                )}
              />
              {errors.direction && (
                <p className="mt-1 text-xs text-red-500">{errors.direction.message}</p>
              )}
            </div>

            <UniInputForm
              label={t("academic_ops.equivalences.add_modal.note", "Ghi chú")}
              type="text"
              placeholder=""
              {...register("note")}
            />
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
