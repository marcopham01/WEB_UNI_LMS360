import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { createSubjectEquivalence } from "@/apis/modules/subject_equivalences";
import { subjectsApi } from "@/apis/modules/uni_subjects";

interface Props {
  open: boolean;
  onClose: () => void;
  subjectId: number | string;
}

type FormValues = {
  equivalent_subject_id: string;
  direction: "one_way" | "two_way";
  note: string;
};

export default function AddEquivalenceModal({ open, onClose, subjectId }: Props) {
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
      equivalent_subject_id: "",
      direction: "one_way",
      note: "",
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

  const directionOptions = [
    { value: "one_way", label: t("academic_ops.equivalences.direction.one_way", "Một chiều") },
    { value: "two_way", label: t("academic_ops.equivalences.direction.two_way", "Hai chiều") },
  ];

  const mutation = useMutation({
    mutationFn: (body: any) => createSubjectEquivalence(subjectId, body),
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
      equivalent_subject_id: Number(values.equivalent_subject_id),
      direction: values.direction,
      note: values.note.trim(),
    });
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.equivalences.add_modal.title", "Thêm học phần tương đương")}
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
            form="add-equivalence-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.common.save", "Lưu")}
          </UniButton>
        </div>
      }
    >
      <form id="add-equivalence-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.equivalences.add_modal.equivalent_subject", "Học phần tương đương")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="equivalent_subject_id"
                rules={{ required: t("academic_ops.equivalences.add_modal.equivalent_subject_required", "Vui lòng chọn học phần tương đương") as string }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("academic_ops.equivalences.add_modal.equivalent_subject_placeholder", "Chọn học phần")}
                    options={subjectOptions}
                    value={value}
                    onChange={(v) => onChange(String(v))}
                  />
                )}
              />
              {errors.equivalent_subject_id && (
                <p className="mt-1 text-xs text-red-500">{errors.equivalent_subject_id.message}</p>
              )}
            </div>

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
              placeholder={t("academic_ops.equivalences.add_modal.note_placeholder", "Ghi chú thêm (nếu có)")}
              {...register("note")}
            />
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
