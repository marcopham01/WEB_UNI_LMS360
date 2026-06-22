import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { Textarea } from "@/components/ui";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { MajorsApi } from "@/apis/modules";
import { ExitWarningModal } from "@/components/shared";

type FormValues = {
  faculty_id: string;
  title: string;
  code: string;
  description: string;
  number_of_programs: string;
  status: string; // active | inactive
};

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  facultyOptions: { value: string; label: string }[];
};

export default function AddMajorModal({
  open,
  onClose,
  onCreated,
  facultyOptions,
}: Props) {
  const { t } = useTranslation();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      faculty_id: "",
      title: "",
      code: "",
      description: "",
      number_of_programs: "",
      status: "active",
    },
  });

  const createMutation = useMutation({
    mutationFn: (body: any) => MajorsApi.createMajor(body),
    onSuccess: () => {
      toast.success(t("majors_page.toast.create_success"));
      onCreated();
      forceClose();
    },
    onError: (error: any) => {
      console.error("Create major failed:", error);
      toast.error(t("majors_page.toast.create_error"));
    },
  });

  const onSubmit = async (v: FormValues) => {
    const body = {
      faculty_id: Number(v.faculty_id),
      title: v.title.trim(),
      code: v.code.trim(),
      description: v.description,
      number_of_programs: v.number_of_programs ? Number(v.number_of_programs) : undefined,
      status: v.status,
    };
    await createMutation.mutateAsync(body);
  };

  const [showExitWarning, setShowExitWarning] = useState(false as boolean);
  const [desc, setDesc] = useState("");
  const descLimit = 100;

  const forceClose = () => {
    reset();
    onClose();
    setShowExitWarning(false);
  };

  const handleClose = () => {
    if (isDirty && !createMutation.isSuccess && !isSubmitting) {
      setShowExitWarning(true);
    } else {
      forceClose();
    }
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("majors_page.modal.add_title")}
      size="lg"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={handleClose}
            className="w-36"
            type="button"
          >
            {t("majors_page.form.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="add-major-form"
            disabled={isSubmitting || createMutation.isPending}
          >
            {createMutation.isPending
              ? t("majors_page.form.create")
              : t("majors_page.form.create")}
          </UniButton>
        </div>
      }
    >
      <form
        id="add-major-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("majors_page.form.faculty")}
                <span className="text-red-500"> *</span>
              </div>
              <Controller
                control={control}
                name="faculty_id"
                rules={{
                  required: t("majors_page.form.required") as string,
                  validate: (v) =>
                    (!!v && v !== "all") ||
                    (t("majors_page.form.required") as string),
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    options={facultyOptions}
                    value={value}
                    onChange={(v) => onChange(String(v))}
                    placeholder={t("majors_page.form.faculty")}
                  />
                )}
              />
              {errors.faculty_id?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.faculty_id.message}
                </div>
              )}
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("majors_page.form.code")}
                <span className="text-red-500"> *</span>
              </div>
              <Controller
                control={control}
                name="code"
                rules={{
                  required: t("majors_page.form.required") as string,
                  minLength: {
                    value: 2,
                    message: t("majors_page.form.required") as string,
                  },
                  maxLength: {
                    value: 20,
                    message: t("majors_page.form.required") as string,
                  },
                }}
                render={({ field }) => (
                  <UniInputForm placeholder="VD: CNTT" {...field} />
                )}
              />
              {errors.code?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.code.message}
                </div>
              )}
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("majors_page.form.title")}
                <span className="text-red-500"> *</span>
              </div>
              <Controller
                control={control}
                name="title"
                rules={{
                  required: t("majors_page.form.required") as string,
                  minLength: {
                    value: 2,
                    message: t("majors_page.form.required") as string,
                  },
                }}
                render={({ field }) => (
                  <UniInputForm
                    placeholder={t("majors_page.form.title")}
                    {...field}
                  />
                )}
              />
              {errors.title?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.title.message}
                </div>
              )}
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("majors_page.form.number_of_programs")}
              </div>
              <Controller
                control={control}
                name="number_of_programs"
                rules={{
                  validate: (v) => {
                    if (!v) return true;
                    const n = Number(v);
                    if (Number.isNaN(n))
                      return t("majors_page.form.required") as string;
                    if (n < 0) return t("majors_page.form.required") as string;
                    if (!Number.isInteger(n))
                      return t("majors_page.form.required") as string;
                    return true;
                  },
                }}
                render={({ field, fieldState }) => (
                  <UniInputForm
                    type="number"
                    min={0}
                    placeholder="VD: 100"
                    error={fieldState.error?.message}
                    {...field}
                  />
                )}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("majors_page.form.status")}
              </div>
              <Controller
                control={control}
                name="status"
                rules={{
                  required: t("majors_page.form.required") as string,
                }}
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
                    value={value}
                    onChange={(v) => onChange(String(v))}
                    placeholder={t("majors_page.form.status")}
                  />
                )}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 flex items-center justify-between text-sm font-medium text-gray-700">
                <span>{t("majors_page.form.description")}</span>
                <span className="dark:text-dark-400 text-xs text-gray-500">
                  {desc.length}/{descLimit}
                </span>
              </div>
              <Controller
                control={control}
                name="description"
                render={({ field: { value, onChange } }) => (
                  <Textarea
                    rows={4}
                    value={value}
                    onChange={(e) => {
                      const v = e.target.value.slice(0, descLimit);
                      setDesc(v);
                      onChange(v);
                    }}
                    placeholder={t("majors_page.form.description")}
                    className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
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
        onConfirm={forceClose}
      />
    </UniModal>
  );
}
