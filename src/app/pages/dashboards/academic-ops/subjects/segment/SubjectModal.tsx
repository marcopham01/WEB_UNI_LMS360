import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniSubject } from "@/apis/modules/uni_subjects";
import { coursesApi } from "@/apis/modules/uni_courses";

type FormValues = {
  course_id: string;
  department_id: string;
  code: string;
  name: string;
  english_name: string;
  credits: string;
  theory_hours: string;
  practice_hours: string;
  subject_type: string;
  grade_kind: string;
  status: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  item?: UniSubject | null;
  onSubmit: (values: Partial<UniSubject>) => Promise<void>;
  isSubmitting?: boolean;
};

export default function SubjectModal({
  open,
  onClose,
  item,
  onSubmit,
  isSubmitting = false,
}: Props) {
  const { t } = useTranslation();
  const isEdit = !!item;
  const [showExitWarning, setShowExitWarning] = useState(false);

  const { data: coursesRes } = useQuery({
    queryKey: ["uni_courses", { per_page: -1 }],
    queryFn: () => coursesApi.list({ per_page: -1 }),
    enabled: open,
  });

  const courseOptions = (() => {
    const root = coursesRes?.data?.data ?? coursesRes?.data ?? {};
    const list = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
    return Array.isArray(list)
      ? list.map((c: any) => ({ value: String(c.id), label: `${c.code} - ${c.name}` }))
      : [];
  })();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      course_id: "",
      department_id: "",
      code: "",
      name: "",
      english_name: "",
      credits: "",
      theory_hours: "",
      practice_hours: "",
      subject_type: "required",
      grade_kind: "numeric",
      status: "active",
    },
  });

  useEffect(() => {
    if (open && item) {
      reset({
        course_id: item.course_id != null ? String(item.course_id) : "",
        department_id: item.department_id != null ? String(item.department_id) : "",
        code: item.code ?? "",
        name: item.name ?? "",
        english_name: item.english_name ?? "",
        credits: item.credits != null ? String(item.credits) : "",
        theory_hours: item.theory_hours != null ? String(item.theory_hours) : "",
        practice_hours: item.practice_hours != null ? String(item.practice_hours) : "",
        subject_type: item.subject_type ?? "required",
        grade_kind: item.grade_kind ?? "numeric",
        status: item.status ?? "active",
      });
    } else if (!open) {
      reset({
        course_id: "",
        department_id: "",
        code: "",
        name: "",
        english_name: "",
        credits: "",
        theory_hours: "",
        practice_hours: "",
        subject_type: "required",
        grade_kind: "numeric",
        status: "active",
      });
    }
  }, [open, item, reset]);

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({
      course_id: values.course_id ? Number(values.course_id) : undefined,
      department_id: values.department_id ? Number(values.department_id) : undefined,
      code: values.code.trim(),
      name: values.name.trim(),
      english_name: values.english_name?.trim() || undefined,
      credits: values.credits ? Number(values.credits) : undefined,
      theory_hours: values.theory_hours ? Number(values.theory_hours) : undefined,
      practice_hours: values.practice_hours ? Number(values.practice_hours) : undefined,
      subject_type: values.subject_type as UniSubject["subject_type"],
      grade_kind: values.grade_kind as UniSubject["grade_kind"],
      status: values.status as UniSubject["status"],
    });
  };

  const handleClose = () => {
    if (isDirty && !isSubmitting) {
      setShowExitWarning(true);
    } else {
      reset();
      onClose();
    }
  };

  const formId = "subject-modal-form";

  return (
    <>
      <UniModal
        open={open}
        onClose={handleClose}
        titleText={
          isEdit
            ? t("academic_ops.subjects.edit_modal.title", "Cập nhật học phần")
            : t("academic_ops.subjects.add_modal.title", "Thêm học phần")
        }
        size="lg"
        footer={
          <div className="flex w-full items-center gap-3">
            <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
              {t("academic_ops.common.cancel", "Hủy")}
            </UniButton>
            <UniButton
              variant="primary"
              className="flex-1"
              type="submit"
              form={formId}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t("academic_ops.common.saving", "Đang lưu...")
                : isEdit
                  ? t("academic_ops.common.save", "Lưu")
                  : t("academic_ops.common.create", "Tạo mới")}
            </UniButton>
          </div>
        }
      >
        <form id={formId} onSubmit={handleSubmit(handleFormSubmit)}>
          <UniFormSection>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.subjects.form.course_id.label", "Môn học")}
                </div>
                <Controller
                  control={control}
                  name="course_id"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.subjects.form.course_id.placeholder", "Chọn môn học")}
                      options={courseOptions}
                      value={value}
                      onChange={(v) => onChange(v as string)}
                    />
                  )}
                />
              </div>

              <UniInputForm
                label={t("academic_ops.subjects.form.department_id.label", "ID Bộ môn")}
                type="number"
                placeholder={t("academic_ops.subjects.form.department_id.placeholder", "Nhập ID bộ môn")}
                error={errors.department_id?.message}
                {...register("department_id")}
              />

              <UniInputForm
                label={t("academic_ops.subjects.form.code.label", "Mã học phần")}
                required
                type="text"
                placeholder={t("academic_ops.subjects.form.code.placeholder", "VD: HP-MATH101-01")}
                error={errors.code?.message}
                {...register("code", {
                  required: t("academic_ops.subjects.form.code.required", "Vui lòng nhập mã học phần") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.subjects.form.name.label", "Tên học phần")}
                required
                type="text"
                placeholder={t("academic_ops.subjects.form.name.placeholder", "VD: Toán cao cấp A1")}
                error={errors.name?.message}
                {...register("name", {
                  required: t("academic_ops.subjects.form.name.required", "Vui lòng nhập tên học phần") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.subjects.form.english_name.label", "Tên tiếng Anh")}
                type="text"
                placeholder={t("academic_ops.subjects.form.english_name.placeholder", "VD: Advanced Mathematics A1")}
                error={errors.english_name?.message}
                {...register("english_name")}
              />

              <div className="grid grid-cols-3 gap-3">
                <UniInputForm
                  label={t("academic_ops.subjects.form.credits.label", "Số tín chỉ")}
                  type="number"
                  placeholder="3"
                  error={errors.credits?.message}
                  {...register("credits")}
                />
                <UniInputForm
                  label={t("academic_ops.subjects.form.theory_hours.label", "Tiết lý thuyết")}
                  type="number"
                  placeholder="30"
                  error={errors.theory_hours?.message}
                  {...register("theory_hours")}
                />
                <UniInputForm
                  label={t("academic_ops.subjects.form.practice_hours.label", "Tiết thực hành")}
                  type="number"
                  placeholder="15"
                  error={errors.practice_hours?.message}
                  {...register("practice_hours")}
                />
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.subjects.form.subject_type.label", "Loại học phần")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="subject_type"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.subjects.form.subject_type.placeholder", "Chọn loại")}
                      options={[
                        { value: "required", label: t("academic_ops.subjects.subject_type.required", "Bắt buộc") },
                        { value: "elective", label: t("academic_ops.subjects.subject_type.elective", "Tự chọn") },
                        { value: "general", label: t("academic_ops.subjects.subject_type.general", "Đại cương") },
                      ]}
                      value={value}
                      onChange={(v) => onChange(v as string)}
                    />
                  )}
                />
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.subjects.form.grade_kind.label", "Hình thức đánh giá")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="grade_kind"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.subjects.form.grade_kind.placeholder", "Chọn hình thức")}
                      options={[
                        { value: "numeric", label: t("academic_ops.subjects.grade_kind.numeric", "Điểm số") },
                        { value: "pass_fail", label: t("academic_ops.subjects.grade_kind.pass_fail", "Đạt/Không đạt") },
                        { value: "exempt", label: t("academic_ops.subjects.grade_kind.exempt", "Miễn") },
                      ]}
                      value={value}
                      onChange={(v) => onChange(v as string)}
                    />
                  )}
                />
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.subjects.form.status.label", "Trạng thái")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="status"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.subjects.form.status.placeholder", "Chọn trạng thái")}
                      options={[
                        { value: "active", label: t("academic_ops.common.status_active", "Hoạt động") },
                        { value: "inactive", label: t("academic_ops.common.status_inactive", "Ngừng") },
                      ]}
                      value={value}
                      onChange={(v) => onChange(v as string)}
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
