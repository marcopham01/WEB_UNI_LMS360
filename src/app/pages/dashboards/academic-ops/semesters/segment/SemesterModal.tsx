import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { Semester } from "@/apis/modules/semesters";
import { academicYearsApi } from "@/apis/modules/academic_years";

type FormValues = {
  academic_year_id: string;
  code: string;
  name: string;
  order_no: string;
  term_type: string;
  is_current: string;
  status: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  item?: Semester | null;
  onSubmit: (values: Partial<Semester>) => Promise<void>;
  isSubmitting?: boolean;
};

export default function SemesterModal({
  open,
  onClose,
  item,
  onSubmit,
  isSubmitting = false,
}: Props) {
  const { t } = useTranslation();
  const isEdit = !!item;
  const [showExitWarning, setShowExitWarning] = useState(false);

  const { data: academicYearsRes } = useQuery({
    queryKey: ["academic_years", { per_page: -1 }],
    queryFn: () => academicYearsApi.list({ per_page: -1 }),
    enabled: open,
  });

  const academicYearOptions = (() => {
    const root = academicYearsRes?.data?.data ?? academicYearsRes?.data ?? {};
    const list = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
    return Array.isArray(list)
      ? list.map((y: any) => ({ value: String(y.id), label: y.name || y.code }))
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
      academic_year_id: "",
      code: "",
      name: "",
      order_no: "1",
      term_type: "main",
      is_current: "false",
      status: "active",
    },
  });

  useEffect(() => {
    if (open && item) {
      reset({
        academic_year_id: item.academic_year_id ? String(item.academic_year_id) : "",
        code: item.code ?? "",
        name: item.name ?? "",
        order_no: item.order_no != null ? String(item.order_no) : "1",
        term_type: item.term_type ?? "main",
        is_current: item.is_current ? "true" : "false",
        status: item.status ?? "active",
      });
    } else if (!open) {
      reset({
        academic_year_id: "",
        code: "",
        name: "",
        order_no: "1",
        term_type: "main",
        is_current: "false",
        status: "active",
      });
    }
  }, [open, item, reset]);

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({
      academic_year_id: values.academic_year_id ? Number(values.academic_year_id) : undefined,
      code: values.code.trim(),
      name: values.name.trim(),
      order_no: values.order_no ? Number(values.order_no) : undefined,
      term_type: values.term_type as Semester["term_type"],
      is_current: values.is_current === "true",
      status: values.status as Semester["status"],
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

  const formId = "semester-modal-form";

  return (
    <>
      <UniModal
        open={open}
        onClose={handleClose}
        titleText={
          isEdit
            ? t("academic_ops.semesters.edit_modal.title", "Cập nhật học kỳ")
            : t("academic_ops.semesters.add_modal.title", "Thêm học kỳ")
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
                  {t("academic_ops.semesters.form.academic_year_id.label", "Niên khóa")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="academic_year_id"
                  rules={{ required: t("academic_ops.semesters.form.academic_year_id.required", "Vui lòng chọn niên khóa") as string }}
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.semesters.form.academic_year_id.placeholder", "Chọn niên khóa")}
                      options={academicYearOptions}
                      value={value}
                      onChange={(v) => onChange(v as string)}
                    />
                  )}
                />
                {errors.academic_year_id?.message && (
                  <div className="mt-1 text-xs text-red-500">{errors.academic_year_id.message}</div>
                )}
              </div>

              <UniInputForm
                label={t("academic_ops.semesters.form.code.label", "Mã học kỳ")}
                required
                type="text"
                placeholder={t("academic_ops.semesters.form.code.placeholder", "VD: HK1-2024")}
                error={errors.code?.message}
                {...register("code", {
                  required: t("academic_ops.semesters.form.code.required", "Vui lòng nhập mã học kỳ") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.semesters.form.name.label", "Tên học kỳ")}
                type="text"
                placeholder={t("academic_ops.semesters.form.name.placeholder", "VD: Học kỳ 1 năm 2024-2025")}
                error={errors.name?.message}
                {...register("name")}
              />

              <UniInputForm
                label={t("academic_ops.semesters.form.order_no.label", "Thứ tự")}
                type="number"
                placeholder="1"
                error={errors.order_no?.message}
                {...register("order_no")}
              />

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.semesters.form.term_type.label", "Loại kỳ")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="term_type"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.semesters.form.term_type.placeholder", "Chọn loại kỳ")}
                      options={[
                        { value: "main", label: t("academic_ops.semesters.term_type.main", "Kỳ chính") },
                        { value: "summer", label: t("academic_ops.semesters.term_type.summer", "Kỳ hè") },
                        { value: "supplementary", label: t("academic_ops.semesters.term_type.supplementary", "Kỳ bổ sung") },
                      ]}
                      value={value}
                      onChange={(v) => onChange(v as string)}
                    />
                  )}
                />
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.semesters.form.is_current.label", "Học kỳ hiện tại")}
                </div>
                <Controller
                  control={control}
                  name="is_current"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.semesters.form.is_current.placeholder", "Chọn")}
                      options={[
                        { value: "true", label: t("academic_ops.common.yes", "Có") },
                        { value: "false", label: t("academic_ops.common.no", "Không") },
                      ]}
                      value={value}
                      onChange={(v) => onChange(v as string)}
                    />
                  )}
                />
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.semesters.form.status.label", "Trạng thái")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="status"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.semesters.form.status.placeholder", "Chọn trạng thái")}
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
