import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { AcademicYear } from "@/apis/modules/academic_years";
import { useState } from "react";

type FormValues = {
  code: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: string;
  status: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  item?: AcademicYear | null;
  onSubmit: (values: Partial<AcademicYear>) => Promise<void>;
  isSubmitting?: boolean;
};

export default function AcademicYearModal({
  open,
  onClose,
  item,
  onSubmit,
  isSubmitting = false,
}: Props) {
  const { t } = useTranslation();
  const isEdit = !!item;
  const [showExitWarning, setShowExitWarning] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      code: "",
      name: "",
      start_date: "",
      end_date: "",
      is_current: "false",
      status: "active",
    },
  });

  useEffect(() => {
    if (open && item) {
      reset({
        code: item.code ?? "",
        name: item.name ?? "",
        start_date: item.start_date ? item.start_date.substring(0, 10) : "",
        end_date: item.end_date ? item.end_date.substring(0, 10) : "",
        is_current: item.is_current ? "true" : "false",
        status: item.status ?? "active",
      });
    } else if (!open) {
      reset({
        code: "",
        name: "",
        start_date: "",
        end_date: "",
        is_current: "false",
        status: "active",
      });
    }
  }, [open, item, reset]);

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({
      code: values.code.trim(),
      name: values.name.trim(),
      // BE expects *time.Time → RFC3339 format required
      start_date: values.start_date ? `${values.start_date}T00:00:00Z` : undefined,
      end_date: values.end_date ? `${values.end_date}T00:00:00Z` : undefined,
      is_current: values.is_current === "true",
      status: values.status as AcademicYear["status"],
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

  const formId = "academic-year-modal-form";

  return (
    <>
      <UniModal
        open={open}
        onClose={handleClose}
        titleText={
          isEdit
            ? t("academic_ops.academic_years.edit_modal.title", "Cập nhật niên khóa")
            : t("academic_ops.academic_years.add_modal.title", "Thêm niên khóa")
        }
        size="lg"
        footer={
          <div className="flex w-full items-center gap-3">
            <UniButton
              variant="outline"
              onClick={handleClose}
              className="w-36"
              type="button"
            >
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
              <UniInputForm
                label={t("academic_ops.academic_years.form.code.label", "Mã niên khóa")}
                required
                type="text"
                placeholder={t("academic_ops.academic_years.form.code.placeholder", "VD: 2024-2025")}
                error={errors.code?.message}
                {...register("code", {
                  required: t("academic_ops.academic_years.form.code.required", "Vui lòng nhập mã niên khóa") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.academic_years.form.name.label", "Tên niên khóa")}
                type="text"
                placeholder={t("academic_ops.academic_years.form.name.placeholder", "VD: Năm học 2024-2025")}
                error={errors.name?.message}
                {...register("name")}
              />

              <UniInputForm
                label={t("academic_ops.academic_years.form.start_date.label", "Ngày bắt đầu")}
                type="date"
                error={errors.start_date?.message}
                {...register("start_date")}
              />

              <UniInputForm
                label={t("academic_ops.academic_years.form.end_date.label", "Ngày kết thúc")}
                type="date"
                error={errors.end_date?.message}
                {...register("end_date")}
              />

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.academic_years.form.is_current.label", "Năm hiện tại")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="is_current"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.academic_years.form.is_current.placeholder", "Chọn")}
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
                  {t("academic_ops.academic_years.form.status.label", "Trạng thái")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="status"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.academic_years.form.status.placeholder", "Chọn trạng thái")}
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
