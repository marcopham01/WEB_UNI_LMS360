import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

import {
  courseSectionApi,
  type ClassProgressStudent,
} from "@/apis/modules/course_sections";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { UniButton } from "@/components/shared/UniButton";
import { Card, Table, THead, TBody, Th, Tr, Td } from "@/components/ui";

/**
 * C4 — Bảng tiến độ lớp cho GV: "ai học tới đâu" trong 1 Lớp học phần (BR-TL-03,
 * tiến độ per-enrollment).
 *
 * Nguồn dữ liệu: `GET /gd/v3/course_sections/{section_id}/progress` — endpoint tổng
 * hợp tiến độ theo lớp, RBAC server-side (chỉ GV phụ trách / khoa / admin). Trả
 * `{ total, students: [{ student_id, user_id, student_name, completed, percent }] }`,
 * trong đó `total` = số Bài (learning_structure level=2) đã published của shadow course
 * theo subject bridge, và mỗi SV có số Bài đã hoàn thành (completed) + tỷ lệ (percent).
 */

interface ClassProgressPanelProps {
  sectionId: number | string;
}

function ProgressBar({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="flex items-center gap-2">
      <div className="dark:bg-dark-600 h-2 w-24 overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-pink-500 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="dark:text-dark-200 text-sm text-gray-700 tabular-nums">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

export function ClassProgressPanel({ sectionId }: ClassProgressPanelProps) {
  const { t } = useTranslation();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["course_sections", sectionId, "class_progress"],
    queryFn: () => courseSectionApi.getClassProgress(sectionId),
    enabled: !!sectionId,
  });

  const total = data?.total ?? 0;
  const students: ClassProgressStudent[] = useMemo(
    () => data?.students ?? [],
    [data],
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="dark:text-dark-100 text-lg font-semibold text-gray-900">
          {t("hoc_tap.class_progress.title")}
        </h3>
        <p className="dark:text-dark-300 text-sm text-gray-500">
          {t("hoc_tap.class_progress.subtitle")}
        </p>
      </div>

      {isLoading ? (
        <LoadingBlock text={t("hoc_tap.class_progress.loading")} />
      ) : isError ? (
        <EmptyState
          icon={ExclamationTriangleIcon}
          text={t("hoc_tap.class_progress.error")}
          action={
            <UniButton variant="outline" onClick={() => refetch()}>
              {t("hoc_tap.class_progress.retry")}
            </UniButton>
          }
        />
      ) : students.length === 0 ? (
        <EmptyState text={t("hoc_tap.class_progress.empty")} />
      ) : (
        <Card className="dark:border-dark-600 dark:bg-dark-800 rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <Table hoverable className="w-full text-left">
              <THead>
                <Tr>
                  <Th className="dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium text-gray-500">
                    {t("hoc_tap.class_progress.col_index")}
                  </Th>
                  <Th className="dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium text-gray-500">
                    {t("hoc_tap.class_progress.col_student")}
                  </Th>
                  <Th className="dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium text-gray-500">
                    {t("hoc_tap.class_progress.col_completed")}
                  </Th>
                  <Th className="dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-sm font-medium text-gray-500">
                    {t("hoc_tap.class_progress.col_percent")}
                  </Th>
                </Tr>
              </THead>
              <TBody>
                {students.map((s, idx) => (
                  <Tr
                    key={s.student_id}
                    className="dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50"
                  >
                    <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-900">
                      {idx + 1}
                    </Td>
                    <Td className="dark:text-dark-100 px-4 py-3 text-sm font-medium text-gray-900">
                      <div className="flex flex-col">
                        <span>{s.student_name || `#${s.student_id}`}</span>
                        {s.student_code ? (
                          <span className="dark:text-dark-400 text-xs text-gray-400">
                            {s.student_code}
                          </span>
                        ) : null}
                      </div>
                    </Td>
                    <Td className="dark:text-dark-100 px-4 py-3 text-sm text-gray-900 tabular-nums">
                      {s.completed}/{total}
                    </Td>
                    <Td className="px-4 py-3 text-sm">
                      <ProgressBar percent={s.percent} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default ClassProgressPanel;
