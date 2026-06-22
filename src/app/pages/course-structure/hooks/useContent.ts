import CoursesApi from "@/apis/modules/courses";
import {
  UpdateStructureContentApi,
  UpdateContentCourseApi,
} from "@/apis/modules/courses";
import ContentService from "@/_services/ContentService";

// ContentService trỏ tới proxy /h5p (máy chủ nội dung H5P từ xa). Dùng để xóa
// nội dung gốc trên máy chủ H5P trước khi gỡ metadata (BR-SG-06).
const contentService = new ContentService("/h5p");

const useContent = () => {
  const getContentCourse = async (
    courseId: string,
    partId?: number | string,
  ) => {
    const normalizedPartId =
      partId === undefined || partId === "" ? undefined : Number(partId);
    const response = await CoursesApi.getContentCourse({
      course_id: courseId,
      page_id: 1,
      per_page: -1,
      ...(normalizedPartId ? { part_id: normalizedPartId } : {}),
    });
    return response.data.h5p_contents;
  };

  const getContentById = async (courseId: string, contentId: string) => {
    const contents = await getContentCourse(courseId);
    return contents.find(
      (content: any) =>
        content.content_id === contentId || content.id === contentId,
    );
  };

  const getStructureContent = async (courseId: string) => {
    const response = await CoursesApi.getStructureContent({
      course_id: courseId,
    });
    return response.items;
  };

  const deleteStructureContent = async (
    courseId: string,
    structureId: number,
  ) => {
    const response = await CoursesApi.deleteStructureContent({
      course_id: courseId,
      structure_id: structureId,
    });
    return response;
  };

  const updateStructureContent = async (
    params: UpdateStructureContentApi["request"],
  ) => {
    const response = await CoursesApi.updateStructureContent(params);
    return response;
  };

  // PATCH metadata bài giảng (title / stt / is_published). Field không gửi giữ nguyên.
  const updateContentCourse = async (
    params: UpdateContentCourseApi["request"],
  ) => {
    const response = await CoursesApi.updateContentCourse(params);
    return response;
  };

  /**
   * Xóa bài giảng 2 bước (BR-SG-06):
   * (1) DELETE /h5p/{contentId} trên máy chủ H5P (ContentService) →
   * (2) DELETE metadata /gd/v3/h5p/contents/{h5pContentId}.
   * Nếu bước (1) lỗi: VẪN gỡ metadata nhưng trả `h5pDeleteFailed=true` để UI cảnh
   * báo "nội dung gốc có thể còn trên máy chủ" (tránh kẹt UI).
   */
  const deleteContentCourse = async (params: {
    /** ID metadata (h5p_content_id). */
    h5pContentId: string;
    /** ID nội dung gốc trên máy chủ H5P (content_id). */
    contentId: string;
  }): Promise<{ h5pDeleteFailed: boolean }> => {
    let h5pDeleteFailed = false;
    try {
      await contentService.delete(params.contentId);
    } catch {
      // Vẫn cho gỡ metadata; báo lên trên để toast cảnh báo.
      h5pDeleteFailed = true;
    }
    await CoursesApi.deleteContentCourse({
      h5p_content_id: params.h5pContentId,
    });
    return { h5pDeleteFailed };
  };

  return {
    getStructureContent,
    deleteStructureContent,
    updateStructureContent,
    getContentCourse,
    getContentById,
    updateContentCourse,
    deleteContentCourse,
  };
};

export default useContent;
