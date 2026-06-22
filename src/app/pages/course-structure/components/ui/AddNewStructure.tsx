import { CoursesApi, CreateStructureContentApi } from "@/apis/modules/courses";
import { UniModal } from "@/components/shared";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniButton } from "@/components/shared/UniButton";
import { Switch } from "@/components/ui";
import React, { forwardRef, Ref, useImperativeHandle, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";

type ParentInfo = {
  parentId: string;
  parentTitle: string;
};

type AddNewStructureProps = {
  onSuccess?: () => void;
  courseId: string;
};

export interface AddNewStructureRef {
  showModal: (parentInfo: ParentInfo) => void;
  hideModal: () => void;
}

type FormData = {
  structure_name: string;
  is_published: boolean;
};

const AddNewStructure = (
  { onSuccess, courseId }: AddNewStructureProps,
  ref: Ref<AddNewStructureRef>,
) => {
  const [open, setOpen] = useState(false);
  const [parentInfo, setParentInfo] = useState<ParentInfo>({
    parentId: "",
    parentTitle: "",
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: {
      structure_name: "",
      is_published: false,
    },
  });

  useImperativeHandle(ref, () => ({
    showModal,
    hideModal,
  }));

  const showModal = (info: ParentInfo) => {
    setOpen(true);
    setParentInfo(info);
    reset({
      structure_name: "",
      is_published: false,
    });
  };

  const hideModal = () => {
    setOpen(false);
    reset();
  };

  const onSubmit = async (data: FormData) => {
    try {
      const formData: CreateStructureContentApi["request"] = {
        course_id: courseId,
        structure_name: data.structure_name,
        parent_id: Number(parentInfo.parentId),
        is_published: data.is_published,
      };
      await CoursesApi.createStructureContent(formData);
      onSuccess?.();
      hideModal();
    } catch (error) {
      console.error("Error creating structure:", error);
      toast.error("Thêm cấu trúc thất bại");
    }
  };

  const isAddingRoot = !parentInfo.parentId;

  return (
    <UniModal
      open={open}
      titleText={isAddingRoot ? "Thêm cấu trúc mới" : "Thêm cấu trúc con"}
      onClose={hideModal}
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          <UniButton
            className="w-36"
            variant="outline"
            onClick={hideModal}
            type="button"
          >
            Đóng
          </UniButton>
          <UniButton
            className="w-full"
            variant="primary"
            onClick={handleSubmit(onSubmit)}
            type="button"
          >
            Thêm mới
          </UniButton>
        </div>
      }
    >
      <div className="border-primary-500 rounded-lg border p-4">
        <div className="space-y-4">
          {/* Tên cấu trúc */}
          <Controller
            name="structure_name"
            control={control}
            rules={{
              required: "Tên cấu trúc là bắt buộc",
            }}
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={isAddingRoot ? "Tên cấu trúc *" : "Tên cấu trúc con *"}
                placeholder="Cấu trúc"
                value={value || ""}
                onChange={onChange}
                required
                error={errors.structure_name?.message}
              />
            )}
          />

          {/* Thuộc cấu trúc cha (chỉ hiển thị khi thêm cấu trúc con) */}
          {!isAddingRoot && (
            <UniInputForm
              label="Thuộc cấu trúc cha"
              placeholder="Cấu trúc"
              value={parentInfo.parentTitle}
              disabled
            />
          )}

          {/* Toggle switch: Không công khai */}
          <div className="flex items-center gap-2">
            <Controller
              name="is_published"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Switch
                  checked={value}
                  onChange={(e) => onChange(e.target.checked)}
                  label="Không công khai"
                />
              )}
            />
          </div>
        </div>
      </div>
    </UniModal>
  );
};

export default forwardRef(AddNewStructure);
