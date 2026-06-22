import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { useState } from "react";
import type { CourseSection } from "@/apis/modules/course_sections";

type FormValues = {
  subject_id: string;
  semester_id: string;
  code: string;
  lecturer_id: string;
  max_capacity: string;
  status: "open" | "closed" | "cancelled";
};

type Props = {
  open: boolean;
  onClose: () => void;
  item?: CourseSection | null;
  subjectOptions: { value: string; label: string }[];
  semesterOptions: { value: string; label: string }[];
  lecturerOptions: { value: string; label: string }[];
  /** Tự sinh mã lớp học phần theo học phần + học kỳ đã chọn. */
  generateCode: (subjectId: string, semesterId: string) => string;
  onSubmit: (data: Partial<CourseSection>) => Promise<void>;
  isPending: boolean;
};

export default function CourseSectionFormModal({
  open,
  onClose,
  item,
  subjectOptions,
  semesterOptions,
  lecturerOptions,
  generateCode,
  onSubmit,
  isPending,
}: Props) {
  const { t } = useTranslation();
  const isEdit = !!item;
  const [showExitWarning, setShowExitWarning] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      subject_id: "",
      semester_id: "",
      code: "",
      lecturer_id: "",
      max_capacity: "",
      status: "open",
    },
  });

  useEffect(() => {
    if (item) {
      reset({
        subject_id: String(item.subject_id ?? ""),
        semester_id: String(item.semester_id ?? ""),
        code: item.code ?? "",
        lecturer_id: String(item.lecturer_id ?? ""),
        max_capacity: String(item.max_capacity ?? ""),
        status: item.status ?? "open",
      });
    } else {
      reset({ subject_id: "", semester_id: "", code: "", lecturer_id: "", max_capacity: "", status: "open" });
    }
  }, [item, reset]);

  // Mã lớp học phần tự sinh theo học phần + học kỳ (chỉ khi tạo mới; khi sửa giữ mã cũ).
  const subjectId = watch("subject_id");
  const semesterId = watch("semester_id");
  useEffect(() => {
    if (!isEdit && subjectId) {
      setValue("code", generateCode(subjectId, semesterId), { shouldDirty: true });
    }
  }, [isEdit, subjectId, semesterId, generateCode, setValue]);

  const codeValue = watch("code");

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({
      subject_id: Number(values.subject_id),
      semester_id: Number(values.semester_id),
      code: values.code.trim(),
      lecturer_id: values.lecturer_id ? Number(values.lecturer_id) : undefined,
      max_capacity: values.max_capacity ? Number(values.max_capacity) : undefined,
      status: values.status,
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

  const statusOptions = [
    { value: "open", label: t("academic_ops.course_sections.status.open", "Đang mở") },
    { value: "closed", label: t("academic_ops.course_sections.status.closed", "Đã đóng") },
    { value: "cancelled", label: t("academic_ops.course_sections.status.cancelled", "Đã hủy") },
  ];

  return (
    <>
      <UniModal
        open={open}
        onClose={handleClose}
        titleText={
          isEdit
            ? t("academic_ops.course_sections.edit_modal.title", "Sửa lớp học phần")
            : t("academic_ops.course_sections.add_modal.title", "Thêm lớp học phần")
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
              form="course-section-form"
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
        <form id="course-section-form" onSubmit={handleSubmit(handleFormSubmit)}>
          <UniFormSection>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.course_sections.fields.subject", "Học phần")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="subject_id"
                  rules={{ required: t("academic_ops.course_sections.errors.subject_required", "Chọn học phần") as string }}
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.course_sections.fields.subject_placeholder", "Chọn học phần")}
                      options={subjectOptions}
                      value={value}
                      onChange={(v) => onChange(String(v))}
                    />
                  )}
                />
                {errors.subject_id?.message && (
                  <div className="mt-1 text-xs text-red-500">{errors.subject_id.message}</div>
                )}
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.course_sections.fields.semester", "Học kỳ")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="semester_id"
                  rules={{ required: t("academic_ops.course_sections.errors.semester_required", "Chọn học kỳ") as string }}
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.course_sections.fields.semester_placeholder", "Chọn học kỳ")}
                      options={semesterOptions}
                      value={value}
                      onChange={(v) => onChange(String(v))}
                    />
                  )}
                />
                {errors.semester_id?.message && (
                  <div className="mt-1 text-xs text-red-500">{errors.semester_id.message}</div>
                )}
              </div>

              <input type="hidden" {...register("code")} />
              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.course_sections.fields.code", "Mã lớp học phần")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <input
                  type="text"
                  readOnly
                  value={codeValue}
                  placeholder={t("academic_ops.course_sections.fields.code_auto", "Tự sinh sau khi chọn học phần")}
                  className="dark:border-dark-500 dark:bg-dark-700 dark:text-dark-200 h-11 w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600"
                />
                <p className="dark:text-dark-300 mt-1 text-xs text-gray-400">
                  {t("academic_ops.course_sections.fields.code_hint", "Mã được tạo tự động theo học phần và số nhóm")}
                </p>
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.course_sections.fields.lecturer", "Giảng viên phụ trách")}
                </div>
                <Controller
                  control={control}
                  name="lecturer_id"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.course_sections.fields.lecturer_placeholder", "Chọn giảng viên")}
                      options={lecturerOptions}
                      value={value}
                      onChange={(v) => onChange(String(v ?? ""))}
                    />
                  )}
                />
              </div>

              <UniInputForm
                label={t("academic_ops.course_sections.fields.max_capacity", "Sĩ số tối đa")}
                type="number"
                placeholder={t("academic_ops.course_sections.fields.max_capacity_placeholder", "VD: 40")}
                error={errors.max_capacity?.message}
                {...register("max_capacity")}
              />

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.course_sections.fields.status", "Trạng thái")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="status"
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.course_sections.fields.status_placeholder", "Chọn trạng thái")}
                      options={statusOptions}
                      value={value}
                      onChange={(v) => onChange(v as "open" | "closed" | "cancelled")}
                    />
                  )}
                />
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
