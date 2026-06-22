import React, { useState } from "react";
import {
  ChevronDownIcon,
  Bars3Icon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import { UniButton } from "@/components/shared/UniButton";
import DeleteIcon from "@/assets/icons/DeleteIcon";
import { LearningStructureType } from "@/apis/modules/courses";

type ChapterContentProps = {
  id: string;
  title: string;
  published: boolean;
  children?: LearningStructureType[];
  isRoot?: boolean;
  onAdd: (parentId: string, parentTitle: string) => void;
  onDelete: (contentId: string, structureName: string) => void;
  onMove: (contentId: string) => void;
  onTogglePublish?: (contentId: string, currentPublished: boolean) => void;
  onEdit?: (contentId: string, structureName: string) => void;
};

const ChapterContent = ({
  id,
  title,
  published,
  children = [],
  isRoot = false,
  onAdd,
  onDelete,
  onMove,
  onTogglePublish,
  onEdit,
}: ChapterContentProps) => {
  const [expanded, setExpanded] = useState(isRoot);
  const hasChildren = children && children.length > 0;

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <div
      className={`rounded-lg border border-gray-200 px-4 ${isRoot ? "bg-primary-50/25" : "bg-white"}`}
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex flex-1 items-center gap-3">
          <button
            className="cursor-move rounded p-1 hover:bg-gray-100"
            onClick={() => onMove(id)}
          >
            <Bars3Icon className="h-6 w-6 text-gray-600" />
          </button>

          <div className="flex flex-1 gap-2">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              {hasChildren && (
                <span className="text-sm text-gray-500">
                  ({children.length} cấu trúc con)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {published ? (
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  Công khai
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                  Không công khai
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onTogglePublish && (
            <UniButton
              variant="ghost"
              onClick={() => onTogglePublish(id, published)}
              title={published ? "Ẩn cấu trúc" : "Công khai cấu trúc"}
            >
              <EyeIcon
                className={`h-5 w-5 ${published ? "text-red-600" : "text-gray-400"}`}
              />
            </UniButton>
          )}
          {onEdit && (
            <UniButton
              variant="ghost"
              onClick={() => onEdit(id, title)}
              title="Chỉnh sửa tên cấu trúc"
            >
              <PencilIcon className="h-5 w-5 text-blue-600" />
            </UniButton>
          )}
          <UniButton variant="ghost" onClick={() => onDelete(id, title)}>
            <DeleteIcon fill="#AD0119" />
          </UniButton>

          <UniButton
            variant="outline"
            onClick={() => onAdd(id, title)}
            className="mx-4"
          >
            Thêm cấu trúc con
          </UniButton>
          {hasChildren && (
            <button
              onClick={toggleExpanded}
              className="flex items-center justify-center rounded-lg p-2 hover:bg-transparent focus:bg-transparent focus:outline-none active:bg-transparent"
              tabIndex={0}
            >
              <ChevronDownIcon
                className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      {expanded && hasChildren && (
        <div className="space-y-3 p-4">
          {children.map((child: any) => (
            <ChapterContent
              key={child.id}
              id={child.id}
              title={child.structure_name}
              published={child.is_published}
              children={child.children}
              onAdd={onAdd}
              onDelete={(contentId: string) =>
                onDelete(contentId, child.structure_name)
              }
              onMove={onMove}
              onTogglePublish={onTogglePublish}
              onEdit={onEdit}
            />
          ))}
          {isRoot && (
            <div className="flex items-center justify-center p-4">
              <PlusIcon
                className="text-primary-500 border-primary-500 h-6 w-6 cursor-pointer rounded-full border-2 font-bold hover:opacity-50"
                onClick={() => onAdd(id, title)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChapterContent;
