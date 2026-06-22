import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { createElectiveGroup } from "@/apis/modules/elective_groups";

interface Props {
  open: boolean;
  onClose: () => void;
  programId: number | string;
}

type FormValues = {
  group_code: string;
  name: string;
  min_credits: string;
  description: string;
};

export default function AddElectiveGroupModal({ open, onClose, programId }: Props) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      group_code: "",
      name: "",
      min_credits: "",
      description: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (body: any) => createElectiveGroup(programId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["elective_groups_nested"] });
      handleClose();
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      group_code: values.group_code.trim(),
      name: values.name.trim(),
      min_credits: Number(values.min_credits),
      description: values.description.trim(),
    });
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.elective_groups.add_modal.title", "Thêm nhóm tự chọn")}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
            {t("academic_ops.common.cancel", "Hủy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="add-elective-group-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.common.save", "Lưu")}
          </UniButton>
        </div>
      }
    >
      <form id="add-elective-group-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <UniInputForm
              label={t("academic_ops.elective_groups.add_modal.group_code", "Mã nhóm")}
              required
              type="text"
              placeholder={t("academic_ops.elective_groups.add_modal.group_code_placeholder", "Ví dụ: TC01")}
              error={errors.group_code?.message}
              {...register("group_code", {
                required: t("academic_ops.elective_groups.add_modal.group_code_required", "Vui lòng nhập mã nhóm") as string,
              })}
            />

            <UniInputForm
              label={t("academic_ops.elective_groups.add_modal.name", "Tên nhóm tự chọn")}
              required
              type="text"
              placeholder={t("academic_ops.elective_groups.add_modal.name_placeholder", "Ví dụ: Nhóm tự chọn Kỹ thuật")}
              error={errors.name?.message}
              {...register("name", {
                required: t("academic_ops.elective_groups.add_modal.name_required", "Vui lòng nhập tên nhóm") as string,
              })}
            />

            <UniInputForm
              label={t("academic_ops.elective_groups.add_modal.min_credits", "Tín chỉ tối thiểu")}
              required
              type="number"
              placeholder={t("academic_ops.elective_groups.add_modal.min_credits_placeholder", "Ví dụ: 6")}
              error={errors.min_credits?.message}
              {...register("min_credits", {
                required: t("academic_ops.elective_groups.add_modal.min_credits_required", "Vui lòng nhập số tín chỉ") as string,
                min: { value: 0, message: t("academic_ops.elective_groups.add_modal.min_credits_min", "Số tín chỉ phải >= 0") as string },
              })}
            />

            <UniInputForm
              label={t("academic_ops.elective_groups.add_modal.description", "Mô tả")}
              type="text"
              placeholder={t("academic_ops.elective_groups.add_modal.description_placeholder", "Mô tả ngắn về nhóm tự chọn")}
              error={errors.description?.message}
              {...register("description")}
            />
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
