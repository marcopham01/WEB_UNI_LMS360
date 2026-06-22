import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { PlusIcon } from "@heroicons/react/24/outline";

import { UniButton } from "../../UniButton";
import ContentListEntryComponent from "./ContentListEntryComponent";
import ContentService from "@/_services/ContentService";
import config from "@/common/config";
import { CoursesApi } from "@/apis/modules/courses";

// Khởi tạo ContentService trỏ tới proxy /h5p (máy chủ nội dung H5P từ xa).
const contentService = new ContentService("/h5p");

type ContentType = {
  contentId: string;
  mainLibrary: string;
  title: string;
  originalNewKey?: string;
};

const targetLibraries = ["H5P.Essay"];

const checkIframeEssay = (container: HTMLElement | null): boolean => {
  // Scope to the H5P editor container so an unrelated iframe elsewhere on the
  // page can't be picked up by mistake.
  const iframe = container?.getElementsByTagName("iframe")?.[0];
  // Use a type assertion to allow TypeScript to access custom properties
  return (
    !!iframe &&
    !!iframe.contentWindow &&
    typeof (iframe.contentWindow as any).isExistedEssay === "function" &&
    (iframe.contentWindow as any).isExistedEssay() === true
  );
};

interface CreateH5PComponentProps {
  courseId: string;
  contentId?: string;
  /**
   * Machine-name H5P được chọn từ ContentTypePicker (ví dụ "H5P.InteractiveVideo").
   * Quyết định mainLibrary mở trong editor + nhãn loại. Mặc định Video tương tác.
   * Hub native của H5P vẫn cho đổi loại; mainLibrary thực tế khi LƯU mới quyết định info.type.
   */
  mainLibrary?: string;
  filter?: {
    grade_id?: string;
    subject_id?: string;
    chapter_id?: string;
    lesson_id?: string;
    part_id?: string;
    resource_id?: string;
    image_url?: string;
    yccd?: number;
    dvkt1?: number;
    dvkt2?: number;
    ma_can_dat?: number;
    ma_dinh_danh?: string;
  };
  onCreateNewContent: (contentId: string) => void;
  /** Đóng trình soạn thảo, quay lại danh sách nội dung của bài học. */
  onClose?: () => void;
}

const DEFAULT_LIBRARY = "H5P.InteractiveVideo";

const CreateH5PComponent = ({
  courseId,
  contentId,
  mainLibrary,
  filter,
  onCreateNewContent,
  onClose,
}: CreateH5PComponentProps) => {
  const { t } = useTranslation();
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const library = mainLibrary || DEFAULT_LIBRARY;

  const makeNewContent = (): ContentType => ({
    contentId: "new",
    mainLibrary: library,
    title: t("soan_giang.new_content_title"),
    originalNewKey: "new-" + Date.now(),
  });

  const [contentList, setContentList] = useState<ContentType[]>([
    { ...makeNewContent(), contentId: contentId ?? "new" },
  ]);

  // actions
  const handleCreateNewContent = () => {
    setContentList((prev) => [makeNewContent(), ...prev]);
  };

  const handleDelete = (content: ContentType) => {
    const next = contentList.filter((c) => c.contentId !== content.contentId);
    setContentList(next);
    if (next.length === 0) onClose?.();
  };

  const handleDiscard = (content: ContentType) => {
    if (content.contentId !== "new") return;
    const next = contentList.filter((c) => c.contentId !== content.contentId);
    setContentList(next);
    // Hủy nội dung mới cuối cùng → quay lại danh sách bài học.
    if (next.length === 0) onClose?.();
  };

  const handleSaved = (data: ContentType) => {
    const { contentId, title, mainLibrary } = data;
    // BR-SG-04: phát hiện Tự luận qua (a) loại đã lưu, (b) loại đã chọn ở picker,
    // hoặc (c) phát hiện essay nhúng trong nội dung phức hợp.
    const isEssayLibrary = targetLibraries.some(
      (lib) => mainLibrary.includes(lib) || library.includes(lib),
    );

    const isIframeEssay = checkIframeEssay(editorContainerRef.current);
    const essayDetected = isEssayLibrary || isIframeEssay;

    handleAddH5PContent({
      contentId,
      title,
      totalSize: 0,
      isEssay: essayDetected,
      mainLibrary,
    });
  };

  const generateDownloadLink = (contentId: string) => {
    return contentService.generateDownloadLink(contentId);
  };

  // handle with h5p
  const handleAddH5PContent = async ({
    contentId,
    title,
    totalSize,
    isEssay,
    mainLibrary,
  }: any) => {
    const body = {
      content_id: contentId,
      course_id: courseId,
      title,
      is_essay: isEssay,
      class_id: filter?.grade_id ? parseInt(filter?.grade_id) : undefined,
      subject_id: filter?.subject_id ? parseInt(filter?.subject_id) : undefined,
      chapter_id: filter?.chapter_id ? parseInt(filter?.chapter_id) : undefined,
      lesson_id: filter?.lesson_id ? parseInt(filter?.lesson_id) : undefined,
      part_id: filter?.part_id ? parseInt(filter?.part_id) : undefined,
      resource_id: filter?.resource_id
        ? parseInt(filter?.resource_id)
        : undefined,
      mode: -1,
      allow_classes_id: [],
      image: filter?.image_url,
      thumb_image: filter?.image_url,
      modes: [-1],
      is_bk_essay: isEssay,
      level: contentService.currentLevel,
      info: {
        type: config.checkNumUIInteractive(mainLibrary),
      },
      hidden_score: true, // hard code
      attempt_limit: 0, // hard code
      content_size: totalSize,
      ma_can_dat: filter?.yccd === -1 ? "" : filter?.yccd,
      ma_dinh_danh: filter?.ma_dinh_danh,
      ma_dvkt1: filter?.dvkt1 === -1 ? "" : filter?.dvkt1,
      ma_dvkt2: filter?.dvkt2 === -1 ? "" : filter?.dvkt2,
    };
    try {
      const res = await CoursesApi.createContentCourse(body);
      if (res && res.data && res.data.h5p_content) {
        onCreateNewContent(res.data.h5p_content.content_id);
      }
      toast.success(t("soan_giang.toasts.create_success"));
    } catch {
      toast.error(t("soan_giang.toasts.create_failed"));
    }
  };

  return (
    <div className="p-6">
      {contentList.length === 0 && (
        <div className="mb-6">
          <UniButton
            variant="outline"
            onClick={handleCreateNewContent}
            icon={<PlusIcon className="h-4 w-4" />}
          >
            {t("soan_giang.add_lesson")}
          </UniButton>
        </div>
      )}

      <div ref={editorContainerRef} className="space-y-4">
        {contentList.map((content) => (
          <ContentListEntryComponent
            key={content.originalNewKey ?? content.contentId}
            contentService={contentService}
            data={content}
            onDelete={handleDelete}
            onDiscard={handleDiscard}
            onSaved={handleSaved}
            generateDownloadLink={generateDownloadLink}
          />
        ))}
      </div>
    </div>
  );
};

export default CreateH5PComponent;
