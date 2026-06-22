import { CoursesApi, UpdateStructureContentApi } from "@/apis/modules/courses";
import { UniModal } from "@/components/shared";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniButton } from "@/components/shared/UniButton";
import React, { forwardRef, Ref, useImperativeHandle, useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";

type StructureInfo = {
  structureId: number;
  structureName: string;
};

type EditStructureModalProps = {
  onSuccess?: () => void;
  courseId: string;
};

export interface EditStructureModalRef {
  showModal: (info: StructureInfo) => void;
  hideModal: () => void;
}

type FormData = {
  structure_name: string;
};

const EditStructureModal = (
  { onSuccess, courseId }: EditStructureModalProps,
  ref: Ref<EditStructureModalRef>,
) => {
  const [open, setOpen] = useState(false);
  const [structureInfo, setStructureInfo] = useState<StructureInfo | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: {
      structure_name: "",
    },
  });

  useImperativeHandle(ref, () => ({
    showModal,
    hideModal,
  }));

  useEffect(() => {
    if (structureInfo) {
      reset({
        structure_name: structureInfo.structureName,
      });
    }
  }, [structureInfo, reset]);

  const showModal = (info: StructureInfo) => {
    setOpen(true);
    setStructureInfo(info);
    reset({
      structure_name: info.structureName,
    });
  };

  const hideModal = () => {
    setOpen(false);
    setStructureInfo(null);
    reset();
  };

  const onSubmit = async (data: FormData) => {
    if (!structureInfo) return;

    try {
      const formData: UpdateStructureContentApi["request"] = {
        course_id: courseId,
        structure_id: structureInfo.structureId,
        structure_name: data.structure_name,
      };
      await CoursesApi.updateStructureContent(formData);
      toast.success("Cập nhật tên cấu trúc thành công");
      onSuccess?.();
      hideModal();
    } catch (error) {
      console.error("Error updating structure:", error);
      toast.error("Cập nhật tên cấu trúc thất bại");
    }
  };

  return (
    <UniModal
      open={open}
      titleText="Chỉnh sửa tên cấu trúc"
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
            Lưu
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
                label="Tên cấu trúc *"
                placeholder="Cấu trúc"
                value={value || ""}
                onChange={onChange}
                required
                error={errors.structure_name?.message}
              />
            )}
          />
        </div>
      </div>
    </UniModal>
  );
};

export default forwardRef(EditStructureModal);

