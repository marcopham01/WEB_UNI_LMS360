import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router";
import CreateH5PComponent from "@/components/shared/h5p/CreateH5PComponent";
import SidebarMenu from "./components/ui/SidebarMenu";
import useContent from "./hooks/useContent";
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

const AddH5PContentPage = () => {
  const { id: courseId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeItemId, setActiveItemId] = useState<string>("");
  const { getStructureContent } = useContent();

  useEffect(() => {
    fetchMenuData();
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

  const handleItemClick = (item: MenuItem) => {
    setActiveItemId(item.id);
    navigate(
      `/course-structure/${courseId}/h5p-content/add?chapter_id=${item.chapterId || ""}`
    );
  };

  const handleCreateSuccess = (h5pContentId: string) => {
    navigate(
      `/course-structure/${courseId}/h5p-content/${h5pContentId}?chapter_id=${searchParams.get("chapter_id") || ""}`
    );
  };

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
          <div className="mb-4 flex items-center gap-4">
            <UniButton
              variant="ghost"
              onClick={() => navigate(-1)}
              icon={<ArrowLeftIcon className="h-4 w-4" />}
              className="text-primary-600 font-bold"
            >
              Quay lại
            </UniButton>
            <h1 className="text-2xl font-bold text-gray-900">
              Tạo nội dung H5P mới
            </h1>
          </div>

          <CreateH5PComponent
            courseId={courseId || ""}
            filter={{
              part_id: searchParams.get("chapter_id") || undefined,
            }}
            onCreateNewContent={handleCreateSuccess}
          />
        </div>
      </div>
    </div>
  );
};

export default AddH5PContentPage;

