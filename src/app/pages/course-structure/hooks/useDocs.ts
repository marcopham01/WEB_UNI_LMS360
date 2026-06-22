import { useCallback, useState } from "react";
import h5pDocsApi, { H5pDoc } from "@/apis/modules/h5p_docs";
import { devFileUrl, uploadFileDisk, uploadFileS3 } from "@/utils/upload";

// =============================================================================
// DEV vs STAGING storage switch cho "Tài liệu số".
//   false (DEV/local): upload ĐĨA qua POST gd/v3/dev_files (storage-agnostic).
//                       Backend (gfilestore) lưu file xuống đĩa. List trả về
//                       RAW key, FE dựng link xem bằng devFileUrl(key).
//   true  (STAGING/S3): upload S3 presigned (uploadFileS3). List trả link đã ký
//                       sẵn → mở trực tiếp.
// Khi lên staging dùng S3, đổi cờ này = true (và đặt EXAM_STORAGE_USE_TYPE=s3 ở BE).
// =============================================================================
const USE_PRESIGNED_S3 = false;

/**
 * Link mở/tải 1 tài liệu từ giá trị `uri` BE trả về.
 *  - S3 mode: `uri` đã là presigned URL (https…) → dùng nguyên.
 *  - Disk mode: `uri` là storage key → dựng link qua dev_files.
 */
export const resolveDocViewUrl = (uri: string): string => {
  if (!uri) return uri;
  if (uri.startsWith("http://") || uri.startsWith("https://")) return uri;
  return devFileUrl(uri);
};

export type DocScope =
  | {
      /** Tài liệu gắn với một Bài (lesson/part). */
      level: "lesson";
      courseId: string;
      partId: number;
      lessonId?: number;
      chapterId?: number;
    }
  | {
      /** Tài liệu chung cho toàn khóa học (không gắn Bài). */
      level: "course";
      courseId: string;
    };

/**
 * Quản lý danh sách "Tài liệu số" (h5p_docs / bảng h5p_contents type=1) cho một
 * phạm vi: một Bài cụ thể (part_id) hoặc toàn khóa (course, part_id rỗng).
 *
 * Backend list trả về MỌI tài liệu của course; ta lọc client-side theo phạm vi:
 *  - lesson: part_id === partId
 *  - course: part_id rỗng / 0 (không gắn Bài nào)
 */
export const useDocs = (scope: DocScope) => {
  const [docs, setDocs] = useState<H5pDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const courseId = scope.courseId;
  const partId = scope.level === "lesson" ? scope.partId : undefined;

  const fetchDocs = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const all = await h5pDocsApi.list({
        course_id: courseId,
        // part_id chỉ thu hẹp ở server cho phạm vi Bài; phạm vi course lấy tất
        // cả rồi lọc các bản ghi không gắn Bài.
        ...(partId ? { part_id: partId } : {}),
      });
      const scoped = all.filter((d) => {
        const docPart = Number(d.part_id ?? 0);
        if (scope.level === "lesson") return docPart === Number(partId);
        // course scope: chỉ tài liệu KHÔNG gắn Bài
        return !docPart;
      });
      setDocs(scoped);
    } catch (error) {
      console.error("Error fetching docs:", error);
    } finally {
      setLoading(false);
    }
  }, [courseId, partId, scope.level]);

  /**
   * Upload nhiều file → mỗi file: upload storage (đĩa ở DEV / S3 ở STAGING) →
   * tạo 1 h5p_doc. Trả về số file tạo thành công.
   */
  const uploadDocs = useCallback(
    async (files: File[]): Promise<number> => {
      if (!courseId || files.length === 0) return 0;
      setUploading(true);
      let created = 0;
      try {
        for (const file of files) {
          // DEV: đĩa qua dev_files. STAGING: S3 presigned. Xem USE_PRESIGNED_S3.
          const uploaded = USE_PRESIGNED_S3
            ? await uploadFileS3(file, "upload/uni/docs")
            : await uploadFileDisk(file, "upload/uni/docs");
          if (!uploaded) continue;
          await h5pDocsApi.create({
            uri: uploaded.url,
            title: uploaded.fileName,
            course_id: courseId,
            ...(scope.level === "lesson"
              ? {
                  part_id: scope.partId,
                  lesson_id: scope.lessonId ?? scope.partId,
                  chapter_id: scope.chapterId,
                }
              : {}),
            // Backend lặp theo key của object → index vào content_size[].
            files: { "0": uploaded.url },
            file_names: { "0": uploaded.fileName },
            content_size: [file.size],
            // Chế độ riêng tư cho luồng soạn giảng ĐH (chưa xuất bản theo lớp).
            modes: [],
            doc_type: 0,
          });
          created += 1;
        }
      } finally {
        setUploading(false);
      }
      return created;
    },
    [courseId, scope],
  );

  const deleteDoc = useCallback(async (id: string) => {
    await h5pDocsApi.remove(id);
  }, []);

  return { docs, loading, uploading, fetchDocs, uploadDocs, deleteDoc };
};

export default useDocs;
