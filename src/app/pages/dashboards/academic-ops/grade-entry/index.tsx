import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { PencilSquareIcon } from "@heroicons/react/20/solid";
import { enrollmentApi, type Enrollment } from "@/apis/modules/enrollments";
import { scoreComponentApi, type ScoreComponent } from "@/apis/modules/score_components";
import { enrollmentScoreApi, type EnrollmentScore } from "@/apis/modules/enrollment_scores";
import { createCrudApi } from "@/apis/modules/crud_api_factory";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { Card, Table, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { ConfirmModal } from "@/components/shared/ConfirmModal";

const sectionApi = createCrudApi("course_sections");

function extractList(res: any) {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  const items = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
  return Array.isArray(items) ? items : [];
}

/** Map enrollmentId -> { componentId -> score } built from API responses */
type ScoreMap = Record<number, Record<number, number | null>>;

interface GradeEntryPageProps {
  /** Khi truyền vào (mode panel trong màn chi tiết lớp học phần), ẩn selector nội bộ. */
  sectionId?: number | string;
}

export function GradeEntryPage({ sectionId: sectionIdProp }: GradeEntryPageProps = {}) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const isEmbedded = sectionIdProp !== undefined && sectionIdProp !== null && sectionIdProp !== "";
  const [internalSectionId, setInternalSectionId] = useState<number | null>(null);
  const selectedSectionId = isEmbedded ? Number(sectionIdProp) : internalSectionId;
  const setSelectedSectionId = setInternalSectionId;
  const [lockTarget, setLockTarget] = useState<Enrollment | null>(null);
  /** Local edit buffer: enrollmentId -> componentId -> value string */
  const [editBuffer, setEditBuffer] = useState<Record<number, Record<number, string>>>({});

  const { data: sectionsRes, isLoading: loadingSections } = useQuery({
    queryKey: ["course_sections"],
    queryFn: () => sectionApi.list({ per_page: -1 }),
    enabled: !isEmbedded,
  });

  const sectionOptions = useMemo(() => {
    const list = extractList(sectionsRes);
    return list.map((s: any) => ({ value: String(s.id), label: s.code }));
  }, [sectionsRes]);

  const { data: enrollmentsRes, isLoading: loadingEnrollments } = useQuery({
    queryKey: ["enrollments", "section", selectedSectionId],
    queryFn: () => enrollmentApi.listBySectionId(selectedSectionId!),
    enabled: !!selectedSectionId,
  });

  const enrollments: Enrollment[] = useMemo(() => extractList(enrollmentsRes), [enrollmentsRes]);

  const { data: componentsRes, isLoading: loadingComponents } = useQuery({
    queryKey: ["score_components", selectedSectionId],
    queryFn: () => scoreComponentApi.listBySectionId(selectedSectionId!),
    enabled: !!selectedSectionId,
  });

  const components: ScoreComponent[] = useMemo(() => extractList(componentsRes), [componentsRes]);

  /** Fetch scores for all enrollments when we have both lists */
  const scoresQueries = useQuery({
    queryKey: ["enrollment_scores_bulk", selectedSectionId, enrollments.map((e) => e.id)],
    queryFn: async () => {
      const results = await Promise.all(
        enrollments.map((e) => enrollmentScoreApi.listScores(e.id)),
      );
      const map: ScoreMap = {};
      results.forEach((res, i) => {
        const scores: EnrollmentScore[] = extractList(res);
        const enrId = enrollments[i].id;
        map[enrId] = {};
        scores.forEach((s) => {
          map[enrId][s.score_component_id] = s.score;
        });
      });
      return map;
    },
    enabled: !!selectedSectionId && enrollments.length > 0 && components.length > 0,
  });

  const scoreMap: ScoreMap = scoresQueries.data ?? {};

  const putScoreMutation = useMutation({
    mutationFn: ({
      enrollmentId,
      componentId,
      score,
    }: {
      enrollmentId: number;
      componentId: number;
      score: number;
    }) => enrollmentScoreApi.putScore(enrollmentId, { score_component_id: componentId, score }),
    onSuccess: (_, vars) => {
      toast.success(t("academic_ops.grade_entry.toast.save_success", "Lưu điểm thành công"));
      qc.invalidateQueries({
        queryKey: ["enrollment_scores_bulk", selectedSectionId],
      });
      // Clear buffer for saved cell
      setEditBuffer((prev) => {
        const next = { ...prev };
        if (next[vars.enrollmentId]) {
          const innerCopy = { ...next[vars.enrollmentId] };
          delete innerCopy[vars.componentId];
          next[vars.enrollmentId] = innerCopy;
        }
        return next;
      });
    },
  });

  const lockMutation = useMutation({
    mutationFn: (enrollmentId: number) => enrollmentScoreApi.lockScores(enrollmentId),
    onSuccess: () => {
      toast.success(t("academic_ops.grade_entry.toast.lock_success", "Khóa điểm thành công"));
      qc.invalidateQueries({ queryKey: ["enrollments", "section", selectedSectionId] });
      setLockTarget(null);
    },
  });

  const handleCellChange = (enrollmentId: number, componentId: number, value: string) => {
    setEditBuffer((prev) => ({
      ...prev,
      [enrollmentId]: { ...(prev[enrollmentId] ?? {}), [componentId]: value },
    }));
  };

  const handleCellBlur = (enrollmentId: number, componentId: number) => {
    const raw = editBuffer[enrollmentId]?.[componentId];
    if (raw === undefined) return;
    const num = parseFloat(raw);
    if (isNaN(num)) return;
    putScoreMutation.mutate({ enrollmentId, componentId, score: num });
  };

  const isLoading = loadingEnrollments || loadingComponents || scoresQueries.isLoading;

  const body = (
    <>
        <div className="flex w-full flex-col gap-5">
          {/* Section selector — chỉ hiển thị khi standalone */}
          {!isEmbedded && (
            <div className="mb-6">
              <FilterBar
                filters={
                  loadingSections ? (
                    <span className="text-sm text-gray-400">{t("academic_ops.common.loading", "Đang tải...")}</span>
                  ) : (
                    <UniSelectForm
                      placeholder={t("academic_ops.grade_entry.page.section_placeholder", "Chọn lớp...")}
                      options={sectionOptions}
                      value={selectedSectionId ? String(selectedSectionId) : ""}
                      onChange={(v) => {
                        setSelectedSectionId(Number(v));
                        setEditBuffer({});
                      }}
                      className="w-52 shrink-0"
                    />
                  )
                }
              />
            </div>
          )}

          {selectedSectionId && (
            <>
              {isLoading ? (
                <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />
              ) : enrollments.length === 0 ? (
                <EmptyState text={t("academic_ops.grade_entry.no_enrollments", "Chưa có sinh viên đăng ký")} />
              ) : components.length === 0 ? (
                <EmptyState text={t("academic_ops.grade_entry.no_components", "Chưa có đầu điểm — vui lòng cấu hình trước")} />
              ) : (
                <Card className="dark:border-dark-600 dark:bg-dark-800 rounded-lg border border-gray-200 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <Table hoverable className="w-full text-left">
                      <THead>
                        <Tr>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium whitespace-nowrap">
                            #
                          </Th>
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium whitespace-nowrap">
                            {t("academic_ops.grade_entry.columns.student_id", "Mã SV")}
                          </Th>
                          {components.map((comp) => (
                            <Th
                              key={comp.id}
                              className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium whitespace-nowrap"
                            >
                              {comp.code}
                              <span className="ml-1 text-xs font-normal text-gray-400">
                                ({comp.weight}%)
                              </span>
                            </Th>
                          ))}
                          <Th className="text-gray-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium whitespace-nowrap">
                            {t("academic_ops.common.actions", "Thao tác")}
                          </Th>
                        </Tr>
                      </THead>
                      <TBody>
                        {enrollments.map((enr, idx) => (
                          <Tr
                            key={enr.id}
                            className="dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50"
                          >
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-900">{idx + 1}</Td>
                            <Td className="dark:text-dark-100 px-4 py-3 text-sm font-medium text-gray-900 whitespace-nowrap">
                              {enr.student_id}
                            </Td>
                            {components.map((comp) => {
                              const savedScore = scoreMap[enr.id]?.[comp.id] ?? null;
                              const bufferVal = editBuffer[enr.id]?.[comp.id];
                              const displayVal =
                                bufferVal !== undefined
                                  ? bufferVal
                                  : savedScore !== null
                                    ? String(savedScore)
                                    : "";

                              return (
                                <Td key={comp.id} className="px-2 py-2">
                                  <input
                                    type="number"
                                    min={0}
                                    max={comp.max_score}
                                    step={0.1}
                                    value={displayVal}
                                    onChange={(e) =>
                                      handleCellChange(enr.id, comp.id, e.target.value)
                                    }
                                    onBlur={() => handleCellBlur(enr.id, comp.id)}
                                    className="dark:bg-dark-700 dark:border-dark-500 dark:text-dark-100 w-20 rounded border border-gray-300 px-2 py-1 text-sm focus:border-red-400 focus:outline-none focus:ring-1 focus:ring-red-300"
                                    placeholder="-"
                                  />
                                </Td>
                              );
                            })}
                            <Td className="px-4 py-3 text-sm whitespace-nowrap">
                              <UniButton
                                variant="navy"
                                onClick={() => setLockTarget(enr)}
                                className="text-xs px-3 py-1"
                              >
                                {t("academic_ops.grade_entry.actions.lock", "Khóa điểm")}
                              </UniButton>
                            </Td>
                          </Tr>
                        ))}
                      </TBody>
                    </Table>
                  </div>
                  <p className="dark:text-dark-400 px-4 py-3 text-xs text-gray-500">
                    {t(
                      "academic_ops.grade_entry.hint",
                      "Nhập điểm vào ô rồi bấm Tab/Enter để lưu. Sau khi khóa điểm hệ thống sẽ tính tổng kết.",
                    )}
                  </p>
                </Card>
              )}
            </>
          )}
        </div>

        {/* Lock confirm */}
        <ConfirmModal
          show={!!lockTarget}
          onClose={() => setLockTarget(null)}
          onOk={async () => {
            if (lockTarget) await lockMutation.mutateAsync(lockTarget.id);
          }}
          confirmLoading={lockMutation.isPending}
          state={lockMutation.isError ? "error" : lockMutation.isSuccess ? "success" : "pending"}
          messages={{
            pending: {
              title: t("academic_ops.grade_entry.lock.title", "Khóa điểm"),
              description: t(
                "academic_ops.grade_entry.lock.desc",
                "Sau khi khóa, điểm sẽ không thể chỉnh sửa và hệ thống sẽ tính điểm tổng kết. Xác nhận?",
              ),
              actionText: t("academic_ops.grade_entry.lock.confirm", "Khóa điểm"),
            },
            success: {
              title: t("academic_ops.grade_entry.lock.success", "Đã khóa điểm"),
              description: "",
              actionText: "",
            },
            error: {
              title: t("academic_ops.common.failed", "Thất bại"),
              description: "",
              actionText: "",
            },
            cancelText: t("academic_ops.common.cancel", "Hủy"),
          }}
        />
    </>
  );

  if (isEmbedded) return body;

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={PencilSquareIcon}
          title={t("academic_ops.grade_entry.page.title", "Nhập điểm sinh viên")}
          subtitle={t("academic_ops.grade_entry.page.subtitle", "Nhập và khóa điểm từng đầu điểm cho sinh viên")}
        />
        {body}
      </div>
    </div>
  );
}

export default GradeEntryPage;
