import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { createSubjectPrerequisite } from "@/apis/modules/subject_prerequisites";
import { subjectsApi } from "@/apis/modules/uni_subjects";

interface Props {
  open: boolean;
  onClose: () => void;
  subjectId: number | string;
}

type FormValues = {
  required_subject_id: string;
  relation: "prerequisite" | "corequisite" | "previous";
};

export default function AddPrerequisiteModal({ open, onClose, subjectId }: Props) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      required_subject_id: "",
      relation: "prerequisite",
    },
  });

  const { data: subjectsRes } = useQuery({
    queryKey: ["uni_subjects", { per_page: -1 }],
    queryFn: () => subjectsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  const subjectItems: any[] =
    subjectsRes?.data?.data?.items ?? subjectsRes?.data?.items ?? [];

  const subjectOptions = subjectItems
    .filter((s: any) => String(s.id) !== String(subjectId))
    .map((s: any) => ({
      value: String(s.id),
      label: `${s.code} — ${s.name}`,
    }));

  const relationOptions = [
    { value: "prerequisite", label: t("academic_ops.prerequisites.relation.prerequisite", "Tiên quyết") },
    { value: "corequisite", label: t("academic_ops.prerequisites.relation.corequisite", "Song hành") },
    { value: "previous", label: t("academic_ops.prerequisites.relation.previous", "Học trước") },
  ];

  const mutation = useMutation({
    mutationFn: (body: any) => createSubjectPrerequisite(subjectId, body),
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
    mutation.mutate({
      required_subject_id: Number(values.required_subject_id),
      relation: values.relation,
    });
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.prerequisites.add_modal.title", "Thêm điều kiện tiên quyết")}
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
            form="add-prerequisite-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.common.save", "Lưu")}
          </UniButton>
        </div>
      }
    >
      <form id="add-prerequisite-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.prerequisites.add_modal.required_subject", "Học phần điều kiện")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="required_subject_id"
                rules={{ required: t("academic_ops.prerequisites.add_modal.required_subject_required", "Vui lòng chọn học phần điều kiện") as string }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("academic_ops.prerequisites.add_modal.required_subject_placeholder", "Chọn học phần")}
                    options={subjectOptions}
                    value={value}
                    onChange={(v) => onChange(String(v))}
                  />
                )}
              />
              {errors.required_subject_id && (
                <p className="mt-1 text-xs text-red-500">{errors.required_subject_id.message}</p>
              )}
            </div>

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
