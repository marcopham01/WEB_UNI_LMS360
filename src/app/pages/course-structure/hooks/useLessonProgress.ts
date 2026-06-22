import { useCallback, useMemo, useState } from "react";
import lessonProgressApi, {
  CourseProgress,
} from "@/apis/modules/lesson_progress";

/**
 * Quản lý tiến độ hoàn thành Bài học cho 1 khóa (docs/11 — MVP).
 * Cung cấp: progress tổng (x/y, %), set bài đã hoàn thành, first_incomplete để
 * auto-open, và 2 hành động mark/unmark (optimistic + refetch).
 */
export const useLessonProgress = (courseId: string | undefined) => {
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchProgress =
    useCallback(async (): Promise<CourseProgress | null> => {
      if (!courseId) return null;
      setLoading(true);
      try {
        const data = await lessonProgressApi.getProgress(courseId);
        setProgress(data);
        return data;
      } catch (error) {
        console.error("Error fetching lesson progress:", error);
        return null;
      } finally {
        setLoading(false);
      }
    }, [courseId]);

  /** Set các structure_id đã hoàn thành — dùng cho ✓ trên cây + nút header. */
  const completedSet = useMemo(() => {
    const set = new Set<number>();
    (progress?.lessons ?? []).forEach((l) => {
      if (l.completed) set.add(l.structure_id);
    });
    return set;
  }, [progress]);

  /**
   * Cập nhật optimistic trạng thái `completed` của 1 Bài + đồng bộ lại
   * `completed`/`percent` từ danh sách lessons. Trả về `progress` trước đó để
   * rollback khi network lỗi.
   */
  const applyLocalCompletion = useCallback(
    (structureId: number, completed: boolean): CourseProgress | null => {
      let snapshot: CourseProgress | null = null;
      setProgress((prev) => {
        if (!prev) return prev;
        snapshot = prev;
        const lessons = prev.lessons.map((l) =>
          l.structure_id === structureId ? { ...l, completed } : l,
        );
        const completedCount = lessons.filter((l) => l.completed).length;
        const percent =
          prev.total > 0 ? (completedCount / prev.total) * 100 : 0;
        return {
          ...prev,
          lessons,
          completed: completedCount,
          percent,
        };
      });
      return snapshot;
    },
    [],
  );

  const markComplete = useCallback(
    async (structureId: number) => {
      if (!courseId) return;
      // Optimistic: bật ✓ ngay, rollback nếu lỗi, refetch nền để đồng bộ.
      const snapshot = applyLocalCompletion(structureId, true);
      try {
        await lessonProgressApi.markComplete(courseId, structureId);
      } catch (error) {
        if (snapshot) setProgress(snapshot); // rollback
        throw error;
      }
      void fetchProgress(); // refetch nền (không chặn UI)
    },
    [courseId, applyLocalCompletion, fetchProgress],
  );

  const unmarkComplete = useCallback(
    async (structureId: number) => {
      if (!courseId) return;
      // Optimistic: tắt ✓ ngay, rollback nếu lỗi, refetch nền để đồng bộ.
      const snapshot = applyLocalCompletion(structureId, false);
      try {
        await lessonProgressApi.unmarkComplete(courseId, structureId);
      } catch (error) {
        if (snapshot) setProgress(snapshot); // rollback
        throw error;
      }
      void fetchProgress(); // refetch nền (không chặn UI)
    },
    [courseId, applyLocalCompletion, fetchProgress],
  );

  return {
    progress,
    loading,
    completedSet,
    fetchProgress,
    markComplete,
    unmarkComplete,
  };
};

export default useLessonProgress;
