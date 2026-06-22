import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router";
import { DocumentTextIcon, PlayIcon, PlusIcon } from "@heroicons/react/24/outline";
import useContent from "./hooks/useContent";
import SidebarMenu from "./components/ui/SidebarMenu";
import { LearningStructureType } from "@/apis/modules/courses";
import { UniButton } from "@/components/shared/UniButton";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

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

const ListH5PContentPage = () => {
  const { id: courseId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [h5pContents, setH5pContents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeItemId, setActiveItemId] = useState<string>("");
  const { getContentCourse, getStructureContent } = useContent();

  useEffect(() => {
    fetchMenuData();
    fetchH5pContents();
  }, [courseId]);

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

  const fetchH5pContents = async () => {
    try {
      setLoading(true);
      const h5pContents = await getContentCourse(courseId || "");
      setH5pContents(h5pContents || []);
    } catch (error) {
      console.error("Error fetching H5P contents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item: MenuItem) => {
    setActiveItemId(item.id);
    // Navigate to list with chapter filter
    navigate(
      `/course-structure/${courseId}/h5p-content/list?chapter_id=${item.chapterId || ""}`
    );
  };

  const handleViewDetail = (h5pContentId: string) => {
    navigate(
      `/course-structure/${courseId}/h5p-content/${h5pContentId}?chapter_id=${searchParams.get("chapter_id") || ""}`
    );
  };

  const handleAddNew = () => {
    navigate(
      `/course-structure/${courseId}/h5p-content/add?chapter_id=${searchParams.get("chapter_id") || ""}`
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
                onClick={() => navigate(-1)}
                icon={<ArrowLeftIcon className="h-4 w-4" />}
                className="text-primary-600 font-bold"
              >
                Quay lại
              </UniButton>
              <h1 className="text-2xl font-bold text-gray-900">
                Danh sách nội dung H5P
              </h1>
            </div>
            <UniButton
              variant="primary"
              onClick={handleAddNew}
              icon={<PlusIcon className="h-5 w-5" />}
            >
              Thêm nội dung mới
            </UniButton>
          </div>

          {h5pContents.length === 0 ? (
            <div className="mt-4 rounded-lg bg-white p-8 shadow-sm">
              <div className="text-center text-gray-500">
                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-4">Chưa có nội dung nào</p>
                <p className="mt-2 text-sm">
                  Tạo nội dung mới bằng cách nhấn nút "Thêm nội dung mới" ở trên
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <div className="mb-4 text-lg font-semibold text-gray-900">
                Danh sách nội dung ({h5pContents.length})
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {h5pContents.map((h5pContent: any) => {
                  const h5pContentId =
                    h5pContent.content_id ||
                    h5pContent.id ||
                    h5pContent.h5p_content_id;
                  const title =
                    h5pContent.title ||
                    h5pContent.name ||
                    "Nội dung không có tiêu đề";

                  return (
                    <div
                      key={h5pContentId}
                      className="group cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                      onClick={() => handleViewDetail(h5pContentId)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <PlayIcon className="text-primary-600 h-5 w-5" />
                            <h3 className="line-clamp-2 font-semibold text-gray-900">
                              {title}
                            </h3>
                          </div>
                          {h5pContent.mainLibrary && (
                            <p className="mt-2 text-sm text-gray-500">
                              {h5pContent.mainLibrary}
                            </p>
                          )}
                          {h5pContentId && (
                            <p className="mt-1 text-xs text-gray-400">
                              ID: {h5pContentId}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                        <span className="text-sm text-gray-600">
                          {h5pContent.is_essay ? "Bài tập" : "Bài giảng"}
                        </span>
                        <span className="text-primary-600 text-sm font-medium">
                          Xem chi tiết →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListH5PContentPage;

