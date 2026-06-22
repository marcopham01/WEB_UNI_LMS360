import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import DepartmentsApi from "@/apis/modules/departments";
import { UniModal } from "@/components/shared";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Textarea } from "@/components/ui";

type Option = { value: string | number; label: string };

export interface EditDepartmentForm {
  title: string;
  code: string;
  is_active: boolean;
  faculty_id?: string;
  description?: string;
  note?: string;
  department_user_id?: string;
}

export default function EditDepartmentModal({
  open,
  onClose,
  department,
  facultyOptions,
  lecturersData = [],
}: {
  open: boolean;
  onClose: () => void;
  department: any;
  facultyOptions: Option[];
  lecturersData?: any[];
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting, errors },
  } = useForm<EditDepartmentForm>({
    defaultValues: {
      title: department?.title || "",
      code: department?.code || "",
      is_active: !!department?.is_active,
      faculty_id: department?.faculty_id ? String(department.faculty_id) : "",
      description: department?.description || "",
      note: department?.note || "",
      department_user_id: department?.department_user_id
        ? String(department.department_user_id)
        : "",
    },
  });

  useEffect(() => {
    reset({
      title: department?.title || "",
      code: department?.code || "",
      is_active: !!department?.is_active,
      faculty_id: department?.faculty_id ? String(department.faculty_id) : "",
      description: department?.description || "",
      note: department?.note || "",
      department_user_id: department?.department_user_id
        ? String(department.department_user_id)
        : "",
    });
  }, [department, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: EditDepartmentForm) =>
      DepartmentsApi.updateDepartment(Number(department.id), {
        title: data.title,
        code: data.code,
        is_active: Boolean(data.is_active),
        faculty_id: data.faculty_id ? Number(data.faculty_id) : undefined,
        description: data.description,
        note: data.note,
        department_user_id: data.department_user_id
          ? Number(data.department_user_id)
          : undefined,
      } as any),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success(t("departments_page.toast.update_success"));
      onClose();
    },
    onError: (error: any) => {
      toast.error(error?.message || t("departments_page.toast.update_error"));
    },
  });

  const onSubmit = (values: EditDepartmentForm) => {
    return updateMutation.mutateAsync(values);
  };

  return (
    <UniModal
      open={open}
      onClose={() => (isDirty ? undefined : onClose())}
      titleText={t("departments_page.modal.edit_title")}
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={onClose}
            className="w-36"
            type="button"
          >
            {t("departments_page.form.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="edit-department-form"
            disabled={isSubmitting || updateMutation.isPending}
          >
            {updateMutation.isPending
              ? t("departments_page.form.update")
              : t("departments_page.form.update")}
          </UniButton>
        </div>
      }
      size="lg"
    >
      <form id="edit-department-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {/* 1. Mã bộ môn - Required */}
            <Controller
              control={control}
              name="code"
              rules={{
                required: t("departments_page.form.required") as string,
              }}
              render={({ field, fieldState }) => (
                <UniInputForm
                  label={t("departments_page.form.code")}
                  placeholder={t("departments_page.form.code")}
                  {...field}
                  error={fieldState.error?.message}
                  required
                />
              )}
            />

            {/* 2. Tên bộ môn - Required */}
            <Controller
              control={control}
              name="title"
              rules={{
                required: t("departments_page.form.required") as string,
              }}
              render={({ field, fieldState }) => (
                <UniInputForm
                  label={t("departments_page.form.title")}
                  placeholder={t("departments_page.form.title")}
                  {...field}
                  error={fieldState.error?.message}
                  required
                />
              )}
            />

            {/* 3. Trưởng bộ môn - Optional */}
            <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
              {t("departments_page.form.head")}
            </div>
            <Controller
              control={control}
              name="department_user_id"
              render={({ field: { value, onChange } }) => (
                <>
                  <UniSelectForm
                    options={lecturersData.map((l) => ({
                      value: String(l.id),
                      label: l.user_fullname,
                    }))}
                    value={value ? String(value) : ""}
                    onChange={(v) => onChange(v)}
                    placeholder={t("departments_page.form.head")}
                  />
                  {value && (
                    <div className="mt-2 flex items-center gap-3 rounded-lg bg-[#0D2240] px-4 py-3 text-white">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-lg font-semibold">
                        {(() => {
                          const lec = lecturersData.find(
                            (l: any) => String(l.id) === String(value),
                          );
                          const initials = (lec?.user_fullname || "")
                            .split(" ")
                            .map((p: string) => p[0])
                            .slice(-2)
                            .join("");
                          return <span>{initials || ""}</span>;
                        })()}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">
                          {lecturersData.find(
                            (l: any) => String(l.id) === String(value),
                          )?.user_fullname || ""}
                        </div>
                        <div className="truncate text-xs opacity-80">
                          {lecturersData.find(
                            (l: any) => String(l.id) === String(value),
                          )?.position || ""}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            />

            {/* 4. Thuộc khoa - Required */}
            <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
              {t("departments_page.form.faculty")}{" "}
              <span className="text-red-500 dark:text-red-400">*</span>
            </div>
            <Controller
              control={control}
              name="faculty_id"
              rules={{
                required: t("departments_page.form.required") as string,
                validate: (value) =>
                  value !== "all" ||
                  (t("departments_page.form.required") as string),
              }}
              render={({ field: { value, onChange } }) => (
                <UniSelectForm
                  options={facultyOptions
                    .filter((o) => o.value !== "all")
                    .map((o) => ({ value: String(o.value), label: o.label }))}
                  value={value ? String(value) : ""}
                  onChange={(v) => onChange(v)}
                  placeholder={t("departments_page.form.faculty")}
                />
              )}
            />
            {errors.faculty_id?.message && (
              <div className="mt-1 text-xs text-red-500">
                {errors.faculty_id.message}
              </div>
            )}

            {/* 5. Trạng thái - Required */}
            <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
              {t("departments_page.form.status")}{" "}
              <span className="text-red-500 dark:text-red-400">*</span>
            </div>
            <Controller
              control={control}
              name="is_active"
              render={({ field: { value, onChange } }) => (
                <UniSelectForm
                  options={[
                    {
                      value: "true",
                      label: t("departments_page.status.active"),
                    },
                    {
                      value: "false",
                      label: t("departments_page.status.inactive"),
                    },
                  ]}
                  value={value ? "true" : "false"}
                  onChange={(v) => onChange(v === "true")}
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
                    {t("departments_page.form.description")}
                  </label>
                  <Textarea
                    rows={4}
                    {...field}
                    className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
                    placeholder={t("departments_page.form.description")}
                  />
                </div>
              )}
            />

            {/* 7. Ghi chú - Optional */}
            <Controller
              control={control}
              name="note"
              render={({ field }) => (
                <UniInputForm
                  label={t("departments_page.form.note")}
                  type="text"
                  placeholder={t("departments_page.form.note")}
                  {...field}
                />
              )}
            />
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
