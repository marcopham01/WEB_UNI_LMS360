import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import {
  ProgramSubject,
  programSubjectsApi,
} from "@/apis/modules/program_subjects";
import { subjectsApi } from "@/apis/modules/uni_subjects";
import { electiveGroupsApi } from "@/apis/modules/elective_groups";

interface Props {
  open: boolean;
  onClose: () => void;
  item: ProgramSubject | null;
  programId: number | string;
}

type FormValues = {
  semester_no: string;
  is_required: string;
  elective_group_id: string;
};

export default function EditProgramSubjectModal({ open, onClose, item, programId }: Props) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      semester_no: "",
      is_required: "true",
      elective_group_id: "",
    },
  });

  useEffect(() => {
    if (item) {
      reset({
        semester_no: String(item.semester_no ?? ""),
        is_required: item.is_required ? "true" : "false",
        elective_group_id: item.elective_group_id ? String(item.elective_group_id) : "",
      });
    }
  }, [item, reset]);

  const { data: groupsRes } = useQuery({
    queryKey: ["elective_groups", { program_id: programId }],
    queryFn: () => electiveGroupsApi.list({ per_page: -1 }),
    enabled: !!programId,
    staleTime: 5 * 60 * 1000,
  });

  const groupItems: any[] =
    groupsRes?.data?.data?.items ?? groupsRes?.data?.items ?? [];

  const groupOptions = [
    { value: "", label: t("academic_ops.program_subjects.no_group", "Không có nhóm") },
    ...groupItems.map((g: any) => ({
      value: String(g.id),
      label: `${g.group_code} — ${g.name}`,
    })),
  ];

  const semesterOptions = Array.from({ length: 10 }, (_, i) => ({
    value: String(i + 1),
    label: t("academic_ops.program_subjects.semester_label", "Học kỳ {{n}}", { n: i + 1 }),
  }));

  const mutation = useMutation({
    mutationFn: (body: any) => programSubjectsApi.update(item!.id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["program_subjects_nested"] });
      handleClose();
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      semester_no: Number(values.semester_no),
      is_required: values.is_required === "true",
      elective_group_id: values.elective_group_id ? Number(values.elective_group_id) : null,
    });
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.program_subjects.edit_modal.title", "Cập nhật học phần trong CTĐT")}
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
            form="edit-program-subject-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.common.save", "Lưu")}
          </UniButton>
        </div>
      }
    >
      <form id="edit-program-subject-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {item && (
              <div className="dark:bg-dark-700 rounded-md bg-gray-50 p-3 text-sm">
                <span className="dark:text-dark-300 text-gray-500">
                  {t("academic_ops.program_subjects.edit_modal.subject_label", "Học phần")}:{" "}
                </span>
                <span className="font-medium">
                  {item.subject_code} — {item.subject_name}
                </span>
              </div>
            )}

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.program_subjects.add_modal.semester_no", "Học kỳ")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="semester_no"
                rules={{ required: t("academic_ops.program_subjects.add_modal.semester_required", "Vui lòng chọn học kỳ") as string }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("academic_ops.program_subjects.add_modal.semester_placeholder", "Chọn học kỳ")}
                    options={semesterOptions}
                    value={value}
                    onChange={(v) => onChange(String(v))}
                  />
                )}
              />
              {errors.semester_no && (
                <p className="mt-1 text-xs text-red-500">{errors.semester_no.message}</p>
              )}
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.program_subjects.add_modal.is_required", "Loại học phần")}
              </div>
              <Controller
                control={control}
                name="is_required"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    options={[
                      { value: "true", label: t("academic_ops.program_subjects.required", "Bắt buộc") },
                      { value: "false", label: t("academic_ops.program_subjects.elective", "Tự chọn") },
                    ]}
                    value={value}
                    onChange={(v) => onChange(String(v))}
                  />
                )}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.program_subjects.add_modal.elective_group", "Nhóm tự chọn")}
              </div>
              <Controller
                control={control}
                name="elective_group_id"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("academic_ops.program_subjects.add_modal.elective_group_placeholder", "Không thuộc nhóm nào")}
                    options={groupOptions}
                    value={value}
                    onChange={(v) => onChange(String(v))}
                  />
                )}
              />
            </div>
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
