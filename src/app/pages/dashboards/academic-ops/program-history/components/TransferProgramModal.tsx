import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniDatePicker } from "@/components/shared/datepicker/UniDatepicker";
import { programHistoryApi } from "@/apis/modules/program_history";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

const programsApi = createCrudApi("training_programs");
const nominalClassApi = createCrudApi("nominal_classes");

type FormValues = {
  to_program_id: number | "";
  to_nominal_class_id: number | "";
  effective_date: string;
  decision_no: string;
  reason: string;
};

interface Props {
  open: boolean;
  onClose: () => void;
  studentId: number;
}

export default function TransferProgramModal({ open, onClose, studentId }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: programsRes } = useQuery({
    queryKey: ["programs_selector"],
    queryFn: () => programsApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: classesRes } = useQuery({
    queryKey: ["nominal_classes_selector"],
    queryFn: () => nominalClassApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  const programs: Array<{ id: number; program_name: string; program_id: string }> =
    (programsRes as any)?.data?.items ?? [];
  const nominalClasses: Array<{ id: number; title: string; code: string }> =
    (classesRes as any)?.data?.items ?? [];

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      to_program_id: "",
      to_nominal_class_id: "",
      effective_date: "",
      decision_no: "",
      reason: "",
    },
  });

  const transferMutation = useMutation({
    mutationFn: (body: any) => programHistoryApi.transfer(studentId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["program_history", studentId],
      });
      reset();
      onClose();
      toast.success(
        t("academic_ops.program_history.toast.transfer_success", "Chuyển ngành thành công"),
      );
    },
    onError: () => {
      toast.error(
        t("academic_ops.program_history.toast.transfer_error", "Chuyển ngành thất bại"),
      );
    },
  });

  const handleFormSubmit = (data: FormValues) => {
    // Convert DD-MM-YYYY to ISO if needed
    let effectiveDate = data.effective_date;
    if (effectiveDate && effectiveDate.includes("-") && effectiveDate.split("-")[0].length === 2) {
      const [d, m, y] = effectiveDate.split("-");
      effectiveDate = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    }
    transferMutation.mutate({
      to_program_id: Number(data.to_program_id),
      to_nominal_class_id: Number(data.to_nominal_class_id),
      effective_date: effectiveDate,
      decision_no: data.decision_no,
      reason: data.reason,
    });
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("academic_ops.program_history.transfer_modal.title", "Chuyển ngành học")}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
            {t("academic_ops.program_history.transfer_modal.cancel", "Hủy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="transfer-program-form"
            disabled={isSubmitting || transferMutation.isPending}
          >
            {transferMutation.isPending
              ? t("academic_ops.program_history.transfer_modal.transferring", "Đang xử lý...")
              : t("academic_ops.program_history.transfer_modal.confirm", "Xác nhận chuyển ngành")}
          </UniButton>
        </div>
      }
    >
      <form id="transfer-program-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.program_history.fields.to_program", "Chương trình đào tạo mới")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="to_program_id"
                rules={{
                  required: t(
                    "academic_ops.program_history.validation.program_required",
                    "Vui lòng chọn chương trình đào tạo",
                  ) as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "academic_ops.program_history.fields.program_placeholder",
                      "Chọn chương trình đào tạo",
                    )}
                    options={programs.map((p) => ({
                      value: p.id.toString(),
                      label: [p.program_id, p.program_name].filter(Boolean).join(" - "),
                    }))}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                  />
                )}
              />
              {errors.to_program_id?.message && (
                <div className="mt-1 text-xs text-red-500">{errors.to_program_id.message}</div>
              )}
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.program_history.fields.to_nominal_class", "Lớp danh nghĩa mới")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="to_nominal_class_id"
                rules={{
                  required: t(
                    "academic_ops.program_history.validation.class_required",
                    "Vui lòng chọn lớp danh nghĩa",
                  ) as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "academic_ops.program_history.fields.class_placeholder",
                      "Chọn lớp danh nghĩa",
                    )}
                    options={nominalClasses.map((c) => ({
                      value: c.id.toString(),
                      label: [c.code, c.title].filter(Boolean).join(" - "),
                    }))}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                  />
                )}
              />
              {errors.to_nominal_class_id?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.to_nominal_class_id.message}
                </div>
              )}
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.program_history.fields.effective_date", "Ngày hiệu lực")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="effective_date"
                rules={{
                  required: t(
                    "academic_ops.program_history.validation.date_required",
                    "Vui lòng chọn ngày hiệu lực",
                  ) as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniDatePicker
                    placeholder={t(
                      "academic_ops.program_history.fields.date_placeholder",
                      "Chọn ngày hiệu lực",
                    )}
                    value={value || ""}
                    onChange={(_, dateStr: string) => onChange(dateStr)}
                    options={{ dateFormat: "d-m-Y" }}
                    error={errors.effective_date?.message}
                  />
                )}
              />
            </div>

            <div>
              <UniInputForm
                label={t("academic_ops.program_history.fields.decision_no", "Số quyết định")}
                required
                type="text"
                placeholder={t(
                  "academic_ops.program_history.fields.decision_no_placeholder",
                  "VD: QĐ-456/2024",
                )}
                error={errors.decision_no?.message}
                {...register("decision_no", {
                  required: t(
                    "academic_ops.program_history.validation.decision_required",
                    "Vui lòng nhập số quyết định",
                  ) as string,
                })}
              />
            </div>

            <div>
              <UniInputForm
                label={t("academic_ops.program_history.fields.reason", "Lý do chuyển ngành")}
                required
                type="text"
                placeholder={t(
                  "academic_ops.program_history.fields.reason_placeholder",
                  "Nhập lý do chuyển ngành...",
                )}
                error={errors.reason?.message}
                {...register("reason", {
                  required: t(
                    "academic_ops.program_history.validation.reason_required",
                    "Vui lòng nhập lý do",
                  ) as string,
                })}
              />
            </div>
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
