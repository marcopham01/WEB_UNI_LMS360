import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useState } from "react";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { EligibleStudent, graduationApi } from "@/apis/modules/graduation";

interface Props {
  open: boolean;
  onClose: () => void;
  student: EligibleStudent | null;
}

export default function GraduationDetailModal({ open, onClose, student }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");

  const { data: reviewRes, isLoading: loadingReview } = useQuery({
    queryKey: ["graduation_review", student?.student_id],
    queryFn: () => graduationApi.getReview(student!.student_id),
    enabled: open && !!student?.student_id,
  });

  const review = reviewRes?.data ?? null;

  const reviewMutation = useMutation({
    mutationFn: () => graduationApi.submitReview(student!.student_id, { note }),
    onSuccess: async () => {
      toast.success(t("academic_ops.graduation.toast.review_success", "Xet tot nghiep thanh cong"));
      await queryClient.invalidateQueries({ queryKey: ["graduation_eligible"] });
      await queryClient.invalidateQueries({ queryKey: ["graduation_review", student?.student_id] });
    },
    onError: () => {
      toast.error(t("academic_ops.graduation.toast.review_error", "Xet tot nghiep that bai"));
    },
  });

  const confirmMutation = useMutation({
    mutationFn: () => graduationApi.confirm(student!.student_id, { note }),
    onSuccess: async () => {
      toast.success(t("academic_ops.graduation.toast.confirm_success", "Xac nhan tot nghiep thanh cong"));
      await queryClient.invalidateQueries({ queryKey: ["graduation_eligible"] });
      await queryClient.invalidateQueries({ queryKey: ["graduation_review", student?.student_id] });
    },
    onError: () => {
      toast.error(t("academic_ops.graduation.toast.confirm_error", "Xac nhan that bai"));
    },
  });

  if (!student) return null;

  const isReviewed = review?.status === "reviewed" || review?.status === "confirmed";
  const isConfirmed = review?.status === "confirmed";
  const isPending = reviewMutation.isPending || confirmMutation.isPending;

  return (
    <UniModal
      open={open}
      onClose={onClose}
      titleText={t("academic_ops.graduation.detail_modal.title", "Xet tot nghiep")}
      size="md"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton variant="outline" onClick={onClose} className="w-36" type="button">
            {t("academic_ops.common.cancel", "Dong")}
          </UniButton>

          {!isReviewed && (
            <UniButton
              variant="primary"
              onClick={() => reviewMutation.mutate()}
              disabled={isPending}
              className="flex-1"
            >
              {reviewMutation.isPending
                ? t("academic_ops.common.loading", "Dang xu ly...")
                : t("academic_ops.graduation.buttons.review", "Xet duyet")}
            </UniButton>
          )}

          {isReviewed && !isConfirmed && (
            <UniButton
              variant="orange"
              onClick={() => confirmMutation.mutate()}
              disabled={isPending}
              className="flex-1"
            >
              {confirmMutation.isPending
                ? t("academic_ops.common.loading", "Dang xu ly...")
                : t("academic_ops.graduation.buttons.confirm", "Xac nhan tot nghiep")}
            </UniButton>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Student info */}
        <div className="dark:bg-dark-700 dark:border-dark-600 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h4 className="dark:text-dark-100 mb-3 font-semibold text-gray-800">
            {t("academic_ops.graduation.detail_modal.student_info", "Thong tin sinh vien")}
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="dark:text-dark-300 text-gray-500">
                {t("academic_ops.graduation.columns.student_code", "MSSV:")}
              </span>
              <span className="ml-1 font-medium dark:text-white">{student.student_code}</span>
            </div>
            <div>
              <span className="dark:text-dark-300 text-gray-500">
                {t("academic_ops.graduation.columns.student_name", "Ho ten:")}
              </span>
              <span className="ml-1 font-medium dark:text-white">{student.student_name}</span>
            </div>
            <div>
              <span className="dark:text-dark-300 text-gray-500">
                {t("academic_ops.graduation.columns.faculty", "Khoa:")}
              </span>
              <span className="ml-1 font-medium dark:text-white">{student.faculty_name}</span>
            </div>
            <div>
              <span className="dark:text-dark-300 text-gray-500">
                {t("academic_ops.graduation.columns.major", "Nganh:")}
              </span>
              <span className="ml-1 font-medium dark:text-white">{student.major_name}</span>
            </div>
            <div>
              <span className="dark:text-dark-300 text-gray-500">GPA:</span>
              <span className="ml-1 font-bold text-green-600 dark:text-green-400">
                {student.cumulative_gpa?.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="dark:text-dark-300 text-gray-500">
                {t("academic_ops.graduation.columns.credits", "TC:")}
              </span>
              <span className="ml-1 font-medium dark:text-white">{student.total_credits_earned}</span>
            </div>
          </div>
        </div>

        {/* Current review status */}
        {loadingReview && (
          <div className="flex h-16 items-center justify-center">
            <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-red-600" />
          </div>
        )}

        {review && !loadingReview && (
          <div className="dark:bg-dark-700 dark:border-dark-600 rounded-lg border border-gray-200 bg-blue-50 p-4">
            <h4 className="dark:text-dark-100 mb-2 font-semibold text-gray-800">
              {t("academic_ops.graduation.detail_modal.review_status", "Trang thai xet duyet")}
            </h4>
            <div className="text-sm">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  isConfirmed
                    ? "bg-green-100 text-green-700"
                    : isReviewed
                      ? "bg-blue-100 text-blue-700"
                      : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {isConfirmed
                  ? t("academic_ops.graduation.status.confirmed", "Da xac nhan")
                  : isReviewed
                    ? t("academic_ops.graduation.status.reviewed", "Da xet duyet")
                    : t("academic_ops.graduation.status.pending", "Cho xet duyet")}
              </span>
              {review.note && (
                <p className="dark:text-dark-300 mt-2 text-gray-600">
                  {t("academic_ops.graduation.detail_modal.note_label", "Ghi chu:")} {review.note}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Note textarea */}
        {!isConfirmed && (
          <div>
            <label className="dark:text-dark-200 mb-1 block text-sm font-medium text-gray-700">
              {t("academic_ops.graduation.detail_modal.note", "Ghi chu xet duyet")}
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder={t("academic_ops.graduation.detail_modal.note_placeholder", "Nhap ghi chu (neu co)...")}
              className="dark:bg-dark-800 dark:border-dark-600 dark:text-dark-100 dark:placeholder:text-dark-400 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
            />
          </div>
        )}
      </div>
    </UniModal>
  );
}
