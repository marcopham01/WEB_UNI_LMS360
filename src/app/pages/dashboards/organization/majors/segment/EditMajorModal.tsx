import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import MajorsApi from "@/apis/modules/majors";
import { UniModal } from "@/components/shared";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Textarea } from "@/components/ui";

type Option = { value: string | number; label: string };

export interface EditMajorForm {
  title: string;
  code: string;
  status: string; // "active" | "inactive"
  faculty_id?: string;
  description?: string;
  number_of_programs?: number | string;
}

export default function EditMajorModal({
  open,
  onClose,
  major,
  facultyOptions,
}: {
  open: boolean;
  onClose: () => void;
  major: any;
  facultyOptions: Option[];
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting, errors },
  } = useForm<EditMajorForm>({
    defaultValues: {
      title: major?.title || "",
      code: major?.code || "",
      status: major?.status || "active",
      faculty_id: major?.faculty_id ? String(major.faculty_id) : "",
      description: major?.description || "",
      number_of_programs:
        typeof major?.number_of_programs === "number"
          ? major.number_of_programs
          : major?.number_of_programs || "",
    },
  });

  useEffect(() => {
    reset({
      title: major?.title || "",
      code: major?.code || "",
      status: major?.status || "active",
      faculty_id: major?.faculty_id ? String(major.faculty_id) : "",
      description: major?.description || "",
      number_of_programs:
        typeof major?.number_of_programs === "number"
          ? major.number_of_programs
          : major?.number_of_programs || "",
    });
  }, [major, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: EditMajorForm) =>
      MajorsApi.updateMajor(Number(major.id), {
        title: data.title?.trim(),
        code: data.code?.trim(),
        status: data.status,
        faculty_id: data.faculty_id ? Number(data.faculty_id) : undefined,
        description: data.description,
        number_of_programs:
          data.number_of_programs === "" || data.number_of_programs === undefined
            ? undefined
            : Number(data.number_of_programs),
      } as any),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["majors"] });
      toast.success(t("majors_page.toast.update_success"));
      onClose();
    },
    onError: (error: any) => {
      toast.error(error?.message || t("majors_page.toast.update_error"));
    },
  });

  const onSubmit = (values: EditMajorForm) => {
    return updateMutation.mutateAsync(values);
  };

  if (!major) return null;

  return (
    <UniModal
      open={open}
      onClose={() => (isDirty ? undefined : onClose())}
      titleText={t("majors_page.modal.edit_title")}
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={onClose}
            className="w-36"
            type="button"
          >
            {t("majors_page.form.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="edit-major-form"
            disabled={isSubmitting || updateMutation.isPending}
          >
            {updateMutation.isPending
              ? t("majors_page.form.update")
              : t("majors_page.form.update")}
          </UniButton>
        </div>
      }
      size="lg"
    >
      <form id="edit-major-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {/* 1. Mã ngành - Required */}
            <Controller
              control={control}
              name="code"
              rules={{
                required: t("majors_page.form.required") as string,
              }}
              render={({ field, fieldState }) => (
                <UniInputForm
                  label={t("majors_page.form.code")}
                  placeholder={t("majors_page.form.code")}
                  {...field}
                  error={fieldState.error?.message}
                  required
                />
              )}
            />

            {/* 2. Tên ngành - Required */}
            <Controller
              control={control}
              name="title"
              rules={{
                required: t("majors_page.form.required") as string,
              }}
              render={({ field, fieldState }) => (
                <UniInputForm
                  label={t("majors_page.form.title")}
                  placeholder={t("majors_page.form.title")}
                  {...field}
                  error={fieldState.error?.message}
                  required
                />
              )}
            />

            {/* 3. Thuộc khoa - Required */}
            <div className="dark:text-dark-200 text-sm font-medium text-gray-700">
              {t("majors_page.form.faculty")}{" "}
              <span className="text-red-500 dark:text-red-400">*</span>
            </div>
            <Controller
              control={control}
              name="faculty_id"
              rules={{
                required: t("majors_page.form.required") as string,
                validate: (value) =>
                  value !== "all" || (t("majors_page.form.required") as string),
              }}
              render={({ field: { value, onChange } }) => {
                const normalizedOptions = facultyOptions
                  .filter((o) => o.value !== "all")
                  .map((o) => ({ value: String(o.value), label: o.label }));

                // Prefer the major's current faculty if present and valid
                const displayValue = (() => {
                  const current = value ? String(value) : "";
                  const hasCurrent = normalizedOptions.some(
                    (o) => o.value === current,
                  );
                  if (hasCurrent) return current;
                  const majorFaculty = major?.faculty_id
                    ? String(major.faculty_id)
                    : "";
                  const hasMajor = normalizedOptions.some(
                    (o) => o.value === majorFaculty,
                  );
                  return hasMajor ? majorFaculty : "";
                })();

                return (
                  <UniSelectForm
                    options={normalizedOptions}
                    value={displayValue}
                    onChange={(v) => onChange(v)}
                    placeholder={t("majors_page.form.faculty")}
                  />
                );
              }}
            />
            {errors.faculty_id?.message && (
              <div className="mt-1 text-xs text-red-500">
                {errors.faculty_id.message}
              </div>
            )}

            {/* 4. Trạng thái - Required */}
            <div className="dark:text-dark-200 text-sm font-medium text-gray-700">
              {t("majors_page.form.status")}{" "}
              <span className="text-red-500 dark:text-red-400">*</span>
            </div>
            <Controller
              control={control}
              name="status"
              render={({ field: { value, onChange } }) => (
                <UniSelectForm
                  options={[
                    {
                      value: "active",
                      label: t("majors_page.status.active"),
                    },
                    {
                      value: "inactive",
                      label: t("majors_page.status.inactive"),
                    },
                  ]}
                  value={value || "active"}
                  onChange={(v) => onChange(v)}
                />
              )}
            />

            {/* 5. Sĩ số tối đa - Optional */}
            <Controller
              control={control}
              name="number_of_programs"
              render={({ field }) => (
                <UniInputForm
                  label={t("majors_page.form.number_of_programs")}
                  type="number"
                  placeholder={t("majors_page.form.number_of_programs")}
                  {...field}
                />
              )}
            />

            {/* 6. Mô tả - Optional */}
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <div>
                  <label className="dark:text-dark-200 mb-1 block text-sm font-medium text-gray-700">
                    {t("majors_page.form.description")}
                  </label>
                  <Textarea
                    rows={4}
                    {...field}
                    className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
                    placeholder={t("majors_page.form.description")}
                  />
                </div>
              )}
            />
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
