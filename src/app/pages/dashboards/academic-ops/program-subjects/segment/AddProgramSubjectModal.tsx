import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import UniModal from "@/components/shared/UniModal";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { createProgramSubject } from "@/apis/modules/program_subjects";
import { subjectsApi } from "@/apis/modules/uni_subjects";
import { electiveGroupsApi } from "@/apis/modules/elective_groups";

interface Props {
  open: boolean;
  onClose: () => void;
  programId: number | string;
}

type FormValues = {
  subject_id: string;
  semester_no: string;
  is_required: string;
  elective_group_id: string;
};

export default function AddProgramSubjectModal({ open, onClose, programId }: Props) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      subject_id: "",
      semester_no: "",
      is_required: "true",
      elective_group_id: "",
    },
  });

  // Load danh sách học phần
  const { data: subjectsRes } = useQuery({
    queryKey: ["uni_subjects", { per_page: -1 }],
    queryFn: () => subjectsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Load danh sách nhóm tự chọn của CTĐT này
  const { data: groupsRes } = useQuery({
    queryKey: ["elective_groups", { program_id: programId }],
    queryFn: () => electiveGroupsApi.list({ per_page: -1 }),
    enabled: !!programId,
    staleTime: 5 * 60 * 1000,
  });

  const subjectItems: any[] =
    subjectsRes?.data?.data?.items ?? subjectsRes?.data?.items ?? [];
  const groupItems: any[] =
    groupsRes?.data?.data?.items ?? groupsRes?.data?.items ?? [];

  const subjectOptions = subjectItems.map((s: any) => ({
    value: String(s.id),
    label: `${s.code} — ${s.name}`,
  }));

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
    mutationFn: (body: any) => createProgramSubject(programId, body),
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
      subject_id: Number(values.subject_id),
      semester_no: Number(values.semester_no),
      is_required: values.is_required === "true",
      elective_group_id: values.elective_group_id ? Number(values.elective_group_id) : null,
    });
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.program_subjects.add_modal.title", "Thêm học phần vào CTĐT")}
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
            form="add-program-subject-form"
            disabled={isSubmitting || mutation.isPending}
          >
            {mutation.isPending
              ? t("academic_ops.common.saving", "Đang lưu...")
              : t("academic_ops.common.save", "Lưu")}
          </UniButton>
        </div>
      }
    >
      <form id="add-program-subject-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.program_subjects.add_modal.subject", "Học phần")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="subject_id"
                rules={{ required: t("academic_ops.program_subjects.add_modal.subject_required", "Vui lòng chọn học phần") as string }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("academic_ops.program_subjects.add_modal.subject_placeholder", "Chọn học phần")}
                    options={subjectOptions}
                    value={value}
                    onChange={(v) => onChange(String(v))}
                  />
                )}
              />
              {errors.subject_id && (
                <p className="mt-1 text-xs text-red-500">{errors.subject_id.message}</p>
              )}
            </div>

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
                {t("academic_ops.program_subjects.add_modal.is_required", "Loại học phần")}{" "}
                <span className="text-red-500">*</span>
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
