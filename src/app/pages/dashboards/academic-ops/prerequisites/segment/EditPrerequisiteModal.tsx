import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import {
  SubjectPrerequisite,
  subjectPrerequisitesApi,
} from "@/apis/modules/subject_prerequisites";

interface Props {
  open: boolean;
  onClose: () => void;
  item: SubjectPrerequisite | null;
}

type FormValues = {
  relation: "prerequisite" | "corequisite" | "previous";
};

export default function EditPrerequisiteModal({ open, onClose, item }: Props) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: { relation: "prerequisite" },
  });

  useEffect(() => {
    if (item) {
      reset({ relation: item.relation ?? "prerequisite" });
    }
  }, [item, reset]);

  const mutation = useMutation({
    mutationFn: (body: any) => subjectPrerequisitesApi.update(item!.id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subject_prerequisites_nested"] });
      handleClose();
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = (values: FormValues) => {
    mutation.mutate({ relation: values.relation });
  };

  const relationOptions = [
    { value: "prerequisite", label: t("academic_ops.prerequisites.relation.prerequisite", "Tiên quyết") },
    { value: "corequisite", label: t("academic_ops.prerequisites.relation.corequisite", "Song hành") },
    { value: "previous", label: t("academic_ops.prerequisites.relation.previous", "Học trước") },
  ];

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.prerequisites.edit_modal.title", "Cập nhật điều kiện tiên quyết")}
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
            form="edit-prerequisite-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.common.save", "Lưu")}
          </UniButton>
        </div>
      }
    >
      <form id="edit-prerequisite-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {item && (
              <div className="dark:bg-dark-700 rounded-md bg-gray-50 p-3 text-sm">
                <span className="dark:text-dark-300 text-gray-500">
                  {t("academic_ops.prerequisites.edit_modal.subject_label", "HP điều kiện")}:{" "}
                </span>
                <span className="font-medium">
                  {item.required_subject_code} — {item.required_subject_name}
                </span>
              </div>
            )}

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.prerequisites.add_modal.relation", "Quan hệ")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="relation"
                rules={{ required: t("academic_ops.prerequisites.add_modal.relation_required", "Vui lòng chọn quan hệ") as string }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    options={relationOptions}
                    value={value}
                    onChange={(v) => onChange(v as "prerequisite" | "corequisite" | "previous")}
                  />
                )}
              />
              {errors.relation && (
                <p className="mt-1 text-xs text-red-500">{errors.relation.message}</p>
              )}
            </div>
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
