import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { UniModal, ExitWarningModal } from "@/components/shared";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Textarea } from "@/components/ui";
import DepartmentsApi from "@/apis/modules/departments";

type StatusValue = "true" | "false";

export interface AddDepartmentPayload {
  title: string;
  code: string;
  is_active: boolean;
  faculty_id?: number | string;
  description?: string;
}

type FormValues = {
  code: string;
  title: string;
  department_user_id: string | number;
  faculty_id: string | number;
  is_active: boolean;
  description: string;
  note: string;
};

export default function AddDepartmentModal({
  open,
  onClose,
  facultyOptions,
  courseId,
  lecturersData = [],
}: {
  open: boolean;
  onClose: () => void;
  statusOptions: { value: StatusValue; label: string; disabled?: boolean }[];
  facultyOptions: {
    value: string | number;
    label: string;
    disabled?: boolean;
  }[];
  courseId?: string | number | null;
  lecturersData?: any[];
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showExitWarning, setShowExitWarning] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      code: "",
      title: "",
      department_user_id: "",
      faculty_id: "all",
      is_active: true,
      description: "",
      note: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (body: any) => DepartmentsApi.createDepartment(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success(t("departments_page.modal.toast.create_success"));
      // Reset form to clear isDirty state
      reset();
      onClose();
    },
    onError: (error: any) => {
      toast.error(
        error?.message || t("departments_page.modal.toast.create_error"),
      );
    },
  });

  if (!open) return null;

  const handleCreateSubmit = async (data: FormValues) => {
    const {
      code,
      title,
      department_user_id,
      faculty_id,
      is_active,
      description,
      note,
    } = data;

    const body = {
      code: code.trim(),
      title: title.trim(),
      department_user_id: department_user_id
        ? Number(department_user_id)
        : undefined,
      faculty_id: Number(faculty_id),
      is_active: is_active,
      description: description?.trim() || "",
      note: note?.trim() || "",
      course_id: courseId ? Number(courseId) : undefined,
    };

    createMutation.mutate(body);
  };

  const handleClose = () => {
    if (isDirty && !createMutation.isSuccess) {
      setShowExitWarning(true);
    } else {
      reset();
      onClose();
    }
  };

  const handleConfirmExit = () => {
    reset();
    setShowExitWarning(false);
    onClose();
  };

  const handleCancelExit = () => {
    setShowExitWarning(false);
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("departments_page.modal.add_title")}
      size="lg"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={handleClose}
            className="w-36"
            type="button"
          >
            {t("departments_page.add_modal.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="add-department-form"
            disabled={isSubmitting || createMutation.isPending}
          >
            {createMutation.isPending
              ? t("departments_page.add_modal.submit.creating")
              : t("departments_page.add_modal.submit.create")}
          </UniButton>
        </div>
      }
    >
      <form
        id="add-department-form"
        onSubmit={handleSubmit(handleCreateSubmit)}
      >
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {/* 1. Mã bộ môn */}
            <div>
              <UniInputForm
                label={t("departments_page.add_modal.form.code.label")}
                required={true}
                type="text"
                placeholder={t(
                  "departments_page.add_modal.form.code.placeholder",
                )}
                error={errors.code?.message}
                {...register("code", {
                  required: t(
                    "departments_page.add_modal.form.code.required",
                  ) as string,
                })}
              />
            </div>

            {/* 2. Tên bộ môn */}
            <div>
              <UniInputForm
                label={t("departments_page.add_modal.form.title.label")}
                required={true}
                type="text"
                placeholder={t(
                  "departments_page.add_modal.form.title.placeholder",
                )}
                error={errors.title?.message}
                {...register("title", {
                  required: t(
                    "departments_page.add_modal.form.title.required",
                  ) as string,
                })}
              />
            </div>

            {/* 3. Trưởng bộ môn */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("departments_page.add_modal.form.head.label")}
              </div>
              <Controller
                control={control}
                name="department_user_id"
                render={({ field: { value, onChange } }) => (
                  <div className="relative z-20">
                    <UniSelectForm
                      placeholder={t(
                        "departments_page.add_modal.form.head.placeholder",
                      )}
                      options={lecturersData.map((lecturer) => ({
                        value: lecturer.id.toString(),
                        label: lecturer.user_fullname,
                      }))}
                      value={value ? value.toString() : ""}
                      onChange={(v) => onChange(v)}
                    />
                  </div>
                )}
              />
            </div>

            {/* 4. Thuộc khoa */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("departments_page.add_modal.form.faculty.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="faculty_id"
                rules={{
                  required: t(
                    "departments_page.add_modal.form.faculty.required",
                  ) as string,
                  validate: (value) =>
                    value !== "all" ||
                    (t(
                      "departments_page.add_modal.form.faculty.required",
                    ) as string),
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "departments_page.add_modal.form.faculty.placeholder",
                    )}
                    options={facultyOptions
                      .filter((option) => option.value !== "all")
                      .map((option) => ({
                        value: option.value.toString(),
                        label: option.label,
                      }))}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(v)}
                  />
                )}
              />
              {errors.faculty_id?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.faculty_id.message}
                </div>
              )}
            </div>

            {/* 5. Trạng thái */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("departments_page.add_modal.form.status.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="is_active"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "departments_page.add_modal.form.status.placeholder",
                    )}
                    options={[
                      {
                        value: "true",
                        label: t(
                          "departments_page.add_modal.form.status.active",
                        ),
                      },
                      {
                        value: "false",
                        label: t(
                          "departments_page.add_modal.form.status.inactive",
                        ),
                      },
                    ]}
                    value={
                      value === true ? "true" : value === false ? "false" : ""
                    }
                    onChange={(v) => onChange(v === "true")}
                  />
                )}
              />
              {errors.is_active?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.is_active.message}
                </div>
              )}
            </div>

            {/* 6. Mô tả */}
            <div>
              <div className="dark:text-dark-200 mb-1 flex items-center justify-between text-sm font-medium text-gray-700">
                <span>
                  {t("departments_page.add_modal.form.description.label")}
                </span>
                <span className="dark:text-dark-400 text-xs text-gray-500">
                  {/* {description.length}/100 */}
                </span>
              </div>
              <Textarea
                placeholder={t(
                  "departments_page.add_modal.form.description.placeholder",
                )}
                rows={4}
                {...register("description")}
                className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
              />
            </div>

            {/* 7. Ghi chú */}
            <div>
              <UniInputForm
                label={t("departments_page.add_modal.form.note.label")}
                type="text"
                placeholder={t(
                  "departments_page.add_modal.form.note.placeholder",
                )}
                error={errors.note?.message}
                {...register("note")}
              />
            </div>
          </div>
        </UniFormSection>
      </form>

      {/* Exit Warning Modal */}
      <ExitWarningModal
        open={showExitWarning}
        onClose={handleCancelExit}
        onConfirm={handleConfirmExit}
      />
    </UniModal>
  );
}
