import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router";
import ViewH5PContentComponent from "@/components/shared/h5p/ViewH5PContentComponent";
import SidebarMenu from "./components/ui/SidebarMenu";
import useContent from "./hooks/useContent";
import { LearningStructureType } from "@/apis/modules/courses";
import { UniButton } from "@/components/shared/UniButton";
import { ArrowLeftIcon, PencilIcon } from "@heroicons/react/24/outline";

type MenuItem = {
  id: string;
  title: string;
  type: "lesson" | "topic" | "subtopic";
  isExpanded?: boolean;
  isHidden?: boolean;
  children?: MenuItem[];
  contentId?: string;
  chapterId?: string;
};

const DetailH5PContentPage = () => {
  const { id: courseId, h5pContentId } = useParams<{
    id: string;
    h5pContentId: string;
  }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeItemId, setActiveItemId] = useState<string>("");
  const [h5pContent, setH5pContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { getStructureContent, getContentById } = useContent();

  useEffect(() => {
    fetchMenuData();
    fetchH5pContent();
  }, [courseId, h5pContentId]);

  const fetchMenuData = async () => {
    const structureContent = await getStructureContent(courseId || "");
    setMenuItems(
      structureContent.map((item: LearningStructureType) => ({
        id: item.id.toString(),
        title: item.structure_name,
        type: "lesson",
        contentId: item.id.toString(),
        chapterId: item.id.toString(),
        children: item.children?.map((child: LearningStructureType) => ({
          id: child.id.toString(),
          title: child.structure_name,
          type: "lesson",
          contentId: child.id.toString(),
          chapterId: child.id.toString(),
        })),
        isExpanded: false,
        isHidden: false,
      })),
    );
  };

  const fetchH5pContent = async () => {
    try {
      setLoading(true);
      const content = await getContentById(courseId || "", h5pContentId || "");
      setH5pContent(content);
    } catch (error) {
      console.error("Error fetching H5P content:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item: MenuItem) => {
    setActiveItemId(item.id);
    navigate(
      `/course-structure/${courseId}/h5p-content/list?chapter_id=${item.chapterId || ""}`
    );
  };

  const handleBackToList = () => {
    navigate(
      `/course-structure/${courseId}/h5p-content/list?chapter_id=${searchParams.get("chapter_id") || ""}`
    );
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <div className="mt-4 flex flex-1 items-center justify-center p-8">
          <div className="text-gray-500">Đang tải nội dung...</div>
        </div>
      </div>
    );
  }

  if (!h5pContentId) {
    return (
      <div className="flex h-screen bg-gray-50">
        <div className="mt-4 flex flex-1 items-center justify-center p-8">
          <div className="text-center text-gray-500">
            <p className="text-lg font-semibold">Không tìm thấy nội dung</p>
            <UniButton
              variant="primary"
              onClick={handleBackToList}
              className="mt-4"
            >
              Quay lại danh sách
            </UniButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <SidebarMenu
        items={menuItems}
        onItemClick={handleItemClick}
        activeItemId={activeItemId}
        searchParams={searchParams}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <UniButton
                variant="ghost"
                onClick={handleBackToList}
                icon={<ArrowLeftIcon className="h-4 w-4" />}
                className="text-primary-600 font-bold"
              >
                Quay lại
              </UniButton>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Chi tiết nội dung H5P
                </h1>
                {h5pContent && (
                  <p className="mt-1 text-sm text-gray-500">
                    {h5pContent.title || h5pContent.name || "Nội dung không có tiêu đề"}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <ViewH5PContentComponent contentId={h5pContentId} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailH5PContentPage;

