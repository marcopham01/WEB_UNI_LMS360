import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "sonner";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useState } from "react";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { UniDatePicker } from "@/components/shared/datepicker/UniDatepicker";
import UniFormSection from "@/components/shared/UniFormSection";
import {
  SchoolsApi,
  type School,
  type SchoolStatus,
  type CreateSchoolBody,
} from "@/apis/modules/schools";

// ----------------------------------------------------------------------

type FormValues = {
  name: string;
  code: string;
  status: SchoolStatus;
  subscription_plan: string;
  max_users: number | "";
  trial_ends_at: string; // DD-MM-YYYY (flatpickr d-m-Y) | "" | ISO from server
  is_active: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  /** Truyền school để vào chế độ sửa; null = tạo mới. */
  school: School | null;
};

const DEFAULT_VALUES: FormValues = {
  name: "",
  code: "",
  status: "trial",
  subscription_plan: "",
  max_users: "",
  trial_ends_at: "",
  is_active: true,
};

/** ISO (server) -> DD-MM-YYYY (flatpickr d-m-Y). */
function isoToDisplay(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/** DD-MM-YYYY -> ISO (UTC midnight) hoặc null nếu trống. */
function displayToIso(display: string): string | null {
  if (!display) return null;
  const [d, m, y] = display.split("-");
  if (!d || !m || !y) return null;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}T00:00:00Z`;
}

export default function SchoolFormModal({ open, onClose, school }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const isEdit = !!school;
  const [showExitWarning, setShowExitWarning] = useState(false);

  const schema = yup.object({
    name: yup
      .string()
      .trim()
      .required(t("super_admin_page.form.name.required")),
    code: yup
      .string()
      .trim()
      .required(t("super_admin_page.form.code.required")),
    status: yup
      .mixed<SchoolStatus>()
      .oneOf(["active", "trial", "suspended"])
      .required(t("super_admin_page.form.status.required")),
    subscription_plan: yup.string().trim().default(""),
    max_users: yup
      .mixed<number | "">()
      .test(
        "is-non-negative",
        t("super_admin_page.form.max_users.invalid"),
        (v) => v === "" || (typeof v === "number" && v >= 0),
      )
      .default(""),
    trial_ends_at: yup.string().default(""),
    is_active: yup.boolean().required().default(true),
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: yupResolver(schema) as never,
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!open) return;
    if (school) {
      reset({
        name: school.name ?? "",
        code: school.code ?? "",
        status: school.status ?? "trial",
        subscription_plan: school.subscription_plan ?? "",
        max_users: typeof school.max_users === "number" ? school.max_users : "",
        trial_ends_at: isoToDisplay(school.trial_ends_at),
        is_active: !!school.is_active,
      });
    } else {
      reset(DEFAULT_VALUES);
    }
  }, [open, school, reset]);

  const mutation = useMutation({
    mutationFn: (body: CreateSchoolBody) =>
      isEdit
        ? SchoolsApi.updateSchool(school!.id, body)
        : SchoolsApi.createSchool(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["schools"] });
      toast.success(
        isEdit
          ? t("super_admin_page.toast.update_success")
          : t("super_admin_page.toast.create_success"),
      );
      doClose();
    },
    onError: (error: { message?: string }) => {
      toast.error(error?.message || t("super_admin_page.toast.save_error"));
    },
  });

  const onSubmit = (values: FormValues) => {
    const body: CreateSchoolBody = {
      name: values.name.trim(),
      code: values.code.trim(),
      status: values.status,
      subscription_plan: values.subscription_plan?.trim() || undefined,
      max_users: values.max_users === "" ? undefined : Number(values.max_users),
      trial_ends_at: displayToIso(values.trial_ends_at),
      is_active: values.is_active,
    };
    mutation.mutate(body);
  };

  const doClose = () => {
    reset(DEFAULT_VALUES);
    setShowExitWarning(false);
    onClose();
  };

  const handleClose = () => {
    if (isDirty && !mutation.isSuccess) {
      setShowExitWarning(true);
    } else {
      doClose();
    }
  };

  const statusOptions = [
    { value: "active", label: t("super_admin_page.status.active") },
    { value: "trial", label: t("super_admin_page.status.trial") },
    { value: "suspended", label: t("super_admin_page.status.suspended") },
  ];

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={
        isEdit
          ? t("super_admin_page.form.edit_title")
          : t("super_admin_page.form.add_title")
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
            {t("super_admin_page.form.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="school-form"
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? t("super_admin_page.form.saving")
              : t("super_admin_page.form.save")}
          </UniButton>
        </div>
      }
    >
      <form id="school-form" onSubmit={handleSubmit(onSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <UniInputForm
              label={t("super_admin_page.form.name.label")}
              required
              type="text"
              placeholder={t("super_admin_page.form.name.placeholder")}
              error={errors.name?.message}
              {...register("name")}
            />

            <UniInputForm
              label={t("super_admin_page.form.code.label")}
              required
              type="text"
              placeholder={t("super_admin_page.form.code.placeholder")}
              error={errors.code?.message}
              {...register("code")}
            />

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("super_admin_page.form.status.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="status"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("super_admin_page.form.status.placeholder")}
                    options={statusOptions}
                    value={value}
                    onChange={(v) => onChange(v as SchoolStatus)}
                  />
                )}
              />
              {errors.status?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.status.message}
                </div>
              )}
            </div>

            <UniInputForm
              label={t("super_admin_page.form.subscription_plan.label")}
              type="text"
              placeholder={t(
                "super_admin_page.form.subscription_plan.placeholder",
              )}
              error={errors.subscription_plan?.message}
              {...register("subscription_plan")}
            />

            <UniInputForm
              label={t("super_admin_page.form.max_users.label")}
              type="number"
              placeholder={t("super_admin_page.form.max_users.placeholder")}
              error={errors.max_users?.message}
              {...register("max_users", {
                setValueAs: (v) => (v === "" || v == null ? "" : Number(v)),
              })}
            />

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("super_admin_page.form.trial_ends_at.label")}
              </div>
              <Controller
                control={control}
                name="trial_ends_at"
                render={({ field: { value, onChange } }) => (
                  <UniDatePicker
                    placeholder={t(
                      "super_admin_page.form.trial_ends_at.placeholder",
                    )}
                    value={value || ""}
                    onChange={(_dates, dateStr: string) => onChange(dateStr)}
                    options={{ dateFormat: "d-m-Y" }}
                    error={errors.trial_ends_at?.message}
                  />
                )}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("super_admin_page.form.is_active.label")}
              </div>
              <Controller
                control={control}
                name="is_active"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("super_admin_page.form.is_active.label")}
                    options={[
                      {
                        value: "true",
                        label: t("super_admin_page.form.is_active.active"),
                      },
                      {
                        value: "false",
                        label: t("super_admin_page.form.is_active.inactive"),
                      },
                    ]}
                    value={value ? "true" : "false"}
                    onChange={(v) => onChange(v === "true")}
                  />
                )}
              />
            </div>
          </div>
        </UniFormSection>
      </form>

      <ExitWarningModal
        open={showExitWarning}
        onClose={() => setShowExitWarning(false)}
        onConfirm={doClose}
      />
    </UniModal>
  );
}
