import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";

import { notiFeatureDevelop } from "@/utils/notiFeatureDevelop";

import ChapterContent from "../ui/ChapterContent";

import nominalClassIcon from "@/assets/train-ops-icons/nominal-class-icon.svg";
import useContent from "../../hooks/useContent";
import AddNewStructure, { AddNewStructureRef } from "../ui/AddNewStructure";
import EditStructureModal, {
  EditStructureModalRef,
} from "../ui/EditStructureModal";
import { PlusIcon } from "@heroicons/react/24/outline";
import { LearningStructureType } from "@/apis/modules/courses";
import ExitWarningModal from "@/components/shared/modal/ExitWarningModal";
import { toast } from "sonner";

const ContentManager = () => {
  const { id: courseId } = useParams<{ id: string }>();
  const [contentTree, setContentTree] = useState<LearningStructureType[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInfo, setDeleteInfo] = useState<{
    contentId: string;
    structureName: string;
  } | null>(null);

  const {
    getStructureContent,
    deleteStructureContent,
    updateStructureContent,
  } = useContent();

  const addNewStructureRef = useRef<AddNewStructureRef>(null);
  const editStructureRef = useRef<EditStructureModalRef>(null);

  useEffect(() => {
    fetchContentCourse();
  }, []);

  const fetchContentCourse = async () => {
    const contentTree = await getStructureContent(courseId || "");
    setContentTree(contentTree);
  };

  const handleAddNewStructure = (parentId: string, parentTitle: string) => {
    addNewStructureRef.current?.showModal({
      parentId,
      parentTitle,
    });
  };

  const handleDeleteClick = (contentId: string, structureName: string) => {
    setDeleteInfo({ contentId, structureName });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteInfo) return;

    try {
      await deleteStructureContent(
        courseId || "",
        Number(deleteInfo.contentId),
      );
      toast.success("Xóa cấu trúc thành công");
      fetchContentCourse();
      setShowDeleteModal(false);
      setDeleteInfo(null);
    } catch (error) {
      console.error("Error deleting structure:", error);
      toast.error("Xóa cấu trúc thất bại");
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteInfo(null);
  };

  const handleTogglePublish = async (
    contentId: string,
    currentPublished: boolean,
  ) => {
    try {
      await updateStructureContent({
        course_id: courseId || "",
        structure_id: Number(contentId),
        is_published: !currentPublished,
      });
      toast.success(
        currentPublished ? "Đã ẩn cấu trúc" : "Đã công khai cấu trúc",
      );
      fetchContentCourse();
    } catch (error) {
      console.error("Error toggling publish:", error);
      toast.error("Thay đổi trạng thái công khai thất bại");
    }
  };

  const handleEditStructure = (contentId: string, structureName: string) => {
    editStructureRef.current?.showModal({
      structureId: Number(contentId),
      structureName,
    });
  };

  return (
    <div>
      <div className="mb-4 flex items-center space-x-3">
        <div>
          <img
            src={nominalClassIcon}
            alt="Nominal Class Icon"
            className="h-8 w-8 bg-white"
          />
        </div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Quản lý khung nội dung học tập
        </h1>
      </div>
      <div className="space-y-3">
        {contentTree?.map((item: any) => (
          <ChapterContent
            key={item.id}
            id={item.id}
            title={item.structure_name}
            published={item.is_published}
            children={item.children || []}
            isRoot={true}
            onAdd={handleAddNewStructure}
            onDelete={(contentId: string, structureName: string) => {
              handleDeleteClick(contentId, structureName);
            }}
            onMove={(contentId: string) => {
              notiFeatureDevelop();
            }}
            onTogglePublish={handleTogglePublish}
            onEdit={handleEditStructure}
          />
        ))}
      </div>
      <div className="flex items-center justify-center p-4">
        <PlusIcon
          className="text-primary-500 border-primary-500 h-6 w-6 cursor-pointer rounded-full border-2 font-bold hover:opacity-50"
          onClick={() => handleAddNewStructure("", "")}
        />
      </div>

      <AddNewStructure
        ref={addNewStructureRef}
        courseId={courseId || ""}
        onSuccess={fetchContentCourse}
      />

      <EditStructureModal
        ref={editStructureRef}
        courseId={courseId || ""}
        onSuccess={fetchContentCourse}
      />

      <ExitWarningModal
        open={showDeleteModal}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xóa cấu trúc"
        message={`Bạn có chắc chắn muốn xóa cấu trúc "${deleteInfo?.structureName}"? Hành động này không thể hoàn tác.`}
        cancelText="Hủy"
        confirmText="Xóa"
      />
    </div>
  );
};

export default ContentManager;
