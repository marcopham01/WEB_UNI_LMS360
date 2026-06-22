import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { UniModal, ExitWarningModal } from "@/components/shared";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Textarea } from "@/components/ui";
import { TrainingProgramsApi } from "@/apis/modules/training_programs";
import { TrainingProgram } from "../programs-datatable/programTypes";

type FormValues = {
  program_id: string;
  order_number: number;
  faculty_id: string | number;
  major_id: string | number;
  program_name: string;
  program_name_abbreviation: string;
  program_head: string | number;
  description: string;
  training_structure: string;
  credits_total: number;
  duration_years: number;
  level: string;
  degree_type: string;
  program_type: string;
  education_system: string;
  delivery_type: string;
  academic_year_id: number;
  nominal_class_id: string | number;
  status: string;
};

export default function EditProgramModal({
  open,
  onClose,
  program,
  onUpdated,
  majorOptions,
  facultyOptions,
  courseId,
}: {
  open: boolean;
  onClose: () => void;
  program: TrainingProgram | null;
  onUpdated: () => void;
  majorOptions: {
    value: string | number;
    label: string;
    disabled?: boolean;
  }[];
  facultyOptions: {
    value: string | number;
    label: string;
    disabled?: boolean;
  }[];
  courseId?: string | number | null;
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
      program_id: "",
      order_number: 1,
      faculty_id: "all",
      major_id: "all",
      program_name: "",
      program_name_abbreviation: "",
      program_head: "",
      description: "",
      training_structure:"",
      credits_total: 0,
      duration_years: 4,
      level: "dai_hoc",
      degree_type: "cu_nhan",
      program_type: "dai_tra",
      education_system: "chinh_quy",
      delivery_type: "tap_trung",
      academic_year_id: 1,
      nominal_class_id: "",
      status: "active",
    },
  });

  // Populate form when program changes
  useEffect(() => {
    if (program) {
      reset({
        program_id: program.program_id || "",
        order_number: program.order_number || 1,
        faculty_id: program.faculty_id || "all",
        major_id: program.major_id || "all",
        program_name: program.program_name || "",
        program_name_abbreviation: program.program_name_abbreviation || "",
        program_head: program.program_head || "",
        description: program.description || "",
        credits_total: program.credits_total || 0,
        duration_years: program.duration_years || 4,
        level: program.level || "dai_hoc",
        degree_type: program.degree_type || "cu_nhan",
        program_type: program.program_type || "dai_tra",
        education_system: program.education_system || "chinh_quy",
        delivery_type: program.delivery_type || "tap_trung",
        academic_year_id: program.academic_year_id || 1,
        nominal_class_id: program.nominal_class_id || "",
        status: program.status || "active",
      });
    }
  }, [program, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: FormValues) =>
      TrainingProgramsApi.updateTrainingProgram(Number(program?.id), {
        program_id: data.program_id,
        order_number: data.order_number,
        faculty_id: data.faculty_id === "all" ? undefined : Number(data.faculty_id),
        major_id: data.major_id === "all" ? undefined : Number(data.major_id),
        program_name: data.program_name,
        program_name_abbreviation: data.program_name_abbreviation,
        program_head: data.program_head ? Number(data.program_head) : undefined,
        description: data.description,
        training_structure: data.training_structure,
        credits_total: data.credits_total,
        duration_years: data.duration_years,
        level: data.level,
        degree_type: data.degree_type,
        program_type: data.program_type,
        education_system: data.education_system,
        delivery_type: data.delivery_type,
        academic_year_id: data.academic_year_id,
        nominal_class_id: data.nominal_class_id
          ? Number(data.nominal_class_id)
          : undefined,
        status: data.status,
      } as any),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["training_programs"] });
      toast.success(t("programs_page.modal.toast.update_success"));
      onUpdated();
    },
    onError: (error: any) => {
      toast.error(
        error?.message || t("programs_page.modal.toast.update_error"),
      );
    },
  });

  if (!open || !program) return null;

  const handleUpdateSubmit = (data: FormValues) => {
    updateMutation.mutate(data);
  };

  const handleClose = () => {
    if (isDirty && !updateMutation.isSuccess) {
      setShowExitWarning(true);
    } else {
      onClose();
    }
  };

  const handleConfirmExit = () => {
    setShowExitWarning(false);
    onClose();
  };

  const handleCancelExit = () => {
    setShowExitWarning(false);
  };

  return (
    <UniModal
      open={open}
      onClose={() => (isDirty ? undefined : onClose())}
      titleText={t("programs_page.modal.edit_title")}
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={onClose}
            className="w-36"
            type="button"
          >
            {t("programs_page.form.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="edit-program-form"
            disabled={isSubmitting || updateMutation.isPending}
          >
            {updateMutation.isPending
              ? t("programs_page.form.update")
              : t("programs_page.form.update")}
          </UniButton>
        </div>
      }
      size="lg"
    >
      <form id="edit-program-form" onSubmit={handleSubmit(handleUpdateSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            {/* Program ID */}
            <div>
              <UniInputForm
                label={t("programs_page.form.program_id.label")}
                required={true}
                type="text"
                placeholder={t("programs_page.form.program_id.placeholder")}
                error={errors.program_id?.message}
                {...register("program_id", {
                  required: t(
                    "programs_page.form.program_id.required",
                  ) as string,
                })}
              />
            </div>

            {/* Program Name */}
            <div>
              <UniInputForm
                label={t("programs_page.form.program_name.label")}
                required={true}
                type="text"
                placeholder={t("programs_page.form.program_name.placeholder")}
                error={errors.program_name?.message}
                {...register("program_name", {
                  required: t(
                    "programs_page.form.program_name.required",
                  ) as string,
                })}
              />
            </div>

            {/* Faculty */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.faculty.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="faculty_id"
                rules={{
                  required: t("programs_page.form.faculty.required") as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("programs_page.form.faculty.placeholder")}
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

            {/* Major */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.major.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="major_id"
                rules={{
                  required: t("programs_page.form.major.required") as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("programs_page.form.major.placeholder")}
                    options={majorOptions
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
              {errors.major_id?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.major_id.message}
                </div>
              )}
            </div>

            {/* Training Structure */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.training_structure.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="training_structure"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "programs_page.form.training_structure.placeholder",
                    )}
                    options={[
                      {
                        value: "credit",
                        label: t("programs_page.form.training_structure.credit"),
                      },
                      {
                        value: "module",
                        label: t(
                          "programs_page.form.training_structure.module",
                        ),
                      },
                    ]}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            {/* Credits Total */}
            <div>
              <UniInputForm
              label={t("programs_page.form.credits_total.label")}
              type="number"
              placeholder={t("programs_page.form.credits_total.placeholder")}
              error={errors.credits_total?.message}
              {...register("credits_total")} // no required, no min
              />
            </div>

            {/* Duration Years */}
            <div>
              <UniInputForm
                label={t("programs_page.form.duration_years.label")}
                required={true}
                type="number"
                placeholder={t("programs_page.form.duration_years.placeholder")}
                error={errors.duration_years?.message}
                {...register("duration_years", {
                  required: t(
                    "programs_page.form.duration_years.required",
                  ) as string,
                  min: {
                    value: 1,
                    message: t(
                      "programs_page.form.duration_years.min",
                    ) as string,
                  },
                })}
              />
            </div>

            {/* Level */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.level.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="level"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t("programs_page.form.level.placeholder")}
                    options={[
                      {
                        value: "trung_cap",
                        label: t("programs_page.form.level.trung_cap"),
                      },
                      {
                        value: "cao_dang",
                        label: t("programs_page.form.level.cao_dang"),
                      },
                      {
                        value: "dai_hoc",
                        label: t("programs_page.form.level.dai_hoc"),
                      },
                      {
                        value: "thac_si",
                        label: t("programs_page.form.level.thac_si"),
                      },
                      {
                        value: "tien_si",
                        label: t("programs_page.form.level.tien_si"),
                      },
                    ]}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            {/* Degree Type */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.degree_type.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="degree_type"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "programs_page.form.degree_type.placeholder",
                    )}
                    options={[
                      {
                        value: "trung_cap",
                        label: t("programs_page.form.degree_type.trung_cap"),
                      },
                      {
                        value: "cao_dang",
                        label: t("programs_page.form.degree_type.cao_dang"),
                      },
                      {
                        value: "cu_nhan",
                        label: t("programs_page.form.degree_type.cu_nhan"),
                      },
                      {
                        value: "ky_su",
                        label: t("programs_page.form.degree_type.ky_su"),
                      },
                      {
                        value: "thac_si",
                        label: t("programs_page.form.degree_type.thac_si"),
                      },
                      {
                        value: "tien_si",
                        label: t("programs_page.form.degree_type.tien_si"),
                      },
                    ]}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            {/* Program Type */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.program_type.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="program_type"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "programs_page.form.program_type.placeholder",
                    )}
                    options={[
                      {
                        value: "dai_tra",
                        label: t("programs_page.form.program_type.dai_tra"),
                      },
                      {
                        value: "chat_luong_cao",
                        label: t(
                          "programs_page.form.program_type.chat_luong_cao",
                        ),
                      },
                      {
                        value: "quoc_te",
                        label: t("programs_page.form.program_type.quoc_te"),
                      },
                    ]}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            {/* Education System */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.education_system.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="education_system"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "programs_page.form.education_system.placeholder",
                    )}
                    options={[
                      {
                        value: "chinh_quy",
                        label: t(
                          "programs_page.form.education_system.chinh_quy",
                        ),
                      },
                      {
                        value: "lien_thong",
                        label: t(
                          "programs_page.form.education_system.lien_thong",
                        ),
                      },
                      {
                        value: "vua_hoc_vua_lam",
                        label: t(
                          "programs_page.form.education_system.vua_hoc_vua_lam",
                        ),
                      },
                      // {
                      //   value: "tu_xa",
                      //   label: t("programs_page.form.education_system.tu_xa"),
                      // },
                      {
                        value: "lien_ket_quoc_te",
                        label: t(
                          "programs_page.form.education_system.lien_ket_quoc_te",
                        ),
                      },
                    ]}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            {/* Delivery Type */}
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("programs_page.form.delivery_type.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="delivery_type"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "programs_page.form.delivery_type.placeholder",
                    )}
                    options={[
                      {
                        value: "tap_trung",
                        label: t("programs_page.form.delivery_type.tap_trung"),
                      },
                      {
                        value: "truc_tuyen",
                        label: t("programs_page.form.delivery_type.truc_tuyen"),
                      },
                      {
                        value: "ket_hop",
                        label: t("programs_page.form.delivery_type.ket_hop"),
                      },
                      // {
                      //   value: "tu_xa",
                      //   label: t("programs_page.form.delivery_type.tu_xa"),
                      // },
                    ]}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            {/* Description */}
            <div>
              <div className="dark:text-dark-200 mb-1 flex items-center justify-between text-sm font-medium text-gray-700">
                <span>{t("programs_page.form.description.label")}</span>
              </div>
              <Textarea
                placeholder={t("programs_page.form.description.placeholder")}
                rows={4}
                {...register("description")}
                className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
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
