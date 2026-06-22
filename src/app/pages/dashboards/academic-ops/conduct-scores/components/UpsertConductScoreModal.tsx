import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { conductScoresApi } from "@/apis/modules/conduct_scores";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

const semestersApi = createCrudApi("semesters");

type FormValues = {
  semester_id: number | "";
  score: number | "";
  note: string;
};

interface Props {
  open: boolean;
  onClose: () => void;
  studentId: number;
}

export default function UpsertConductScoreModal({ open, onClose, studentId }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: semestersRes } = useQuery({
    queryKey: ["semesters_selector"],
    queryFn: () => semestersApi.list({ per_page: -1 }),
    staleTime: 5 * 60 * 1000,
  });

  const semesters: Array<{ id: number; name: string }> =
    (semestersRes as any)?.data?.items ?? [];

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: { semester_id: "", score: "", note: "" },
  });

  const upsertMutation = useMutation({
    mutationFn: (body: any) => conductScoresApi.upsert(studentId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["conduct_scores", studentId],
      });
      reset();
      onClose();
      toast.success(
        t("academic_ops.conduct_scores.toast.upsert_success", "Nhập điểm rèn luyện thành công"),
      );
    },
    onError: () => {
      toast.error(
        t("academic_ops.conduct_scores.toast.upsert_error", "Nhập điểm rèn luyện thất bại"),
      );
    },
  });

  const handleFormSubmit = (data: FormValues) => {
    upsertMutation.mutate({
      semester_id: Number(data.semester_id),
      score: Number(data.score),
      note: data.note,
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
      titleText={t("academic_ops.conduct_scores.upsert_modal.title", "Nhập điểm rèn luyện")}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
            {t("academic_ops.conduct_scores.upsert_modal.cancel", "Hủy")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="upsert-conduct-score-form"
            disabled={isSubmitting || upsertMutation.isPending}
          >
            {upsertMutation.isPending
              ? t("academic_ops.conduct_scores.upsert_modal.saving", "Đang lưu...")
              : t("academic_ops.conduct_scores.upsert_modal.save", "Lưu điểm")}
          </UniButton>
        </div>
      }
    >
      <form id="upsert-conduct-score-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("academic_ops.conduct_scores.fields.semester", "Học kỳ")}{" "}
                <span className="text-red-500">*</span>
              </div>
              <Controller
                control={control}
                name="semester_id"
                rules={{
                  required: t(
                    "academic_ops.conduct_scores.validation.semester_required",
                    "Vui lòng chọn học kỳ",
                  ) as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "academic_ops.conduct_scores.fields.semester_placeholder",
                      "Chọn học kỳ",
                    )}
                    options={semesters.map((s) => ({
                      value: s.id.toString(),
                      label: s.name,
                    }))}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                  />
                )}
              />
              {errors.semester_id?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.semester_id.message}
                </div>
              )}
            </div>

            <div>
              <UniInputForm
                label={t("academic_ops.conduct_scores.fields.score", "Điểm rèn luyện (0–100)")}
                required
                type="number"
                placeholder="0"
                error={errors.score?.message}
                {...register("score", {
                  required: t(
                    "academic_ops.conduct_scores.validation.score_required",
                    "Vui lòng nhập điểm",
                  ) as string,
                  min: {
                    value: 0,
                    message: t(
                      "academic_ops.conduct_scores.validation.score_min",
                      "Điểm tối thiểu là 0",
                    ) as string,
                  },
                  max: {
                    value: 100,
                    message: t(
                      "academic_ops.conduct_scores.validation.score_max",
                      "Điểm tối đa là 100",
                    ) as string,
                  },
                })}
              />
            </div>

            <div>
              <UniInputForm
                label={t("academic_ops.conduct_scores.fields.note", "Ghi chú")}
                type="text"
                placeholder={t(
                  "academic_ops.conduct_scores.fields.note_placeholder",
                  "Ghi chú (nếu có)",
                )}
                error={errors.note?.message}
                {...register("note")}
              />
            </div>
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
