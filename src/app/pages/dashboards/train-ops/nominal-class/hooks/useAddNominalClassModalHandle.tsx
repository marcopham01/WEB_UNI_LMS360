import NominalClassApi from "@/apis/modules/nominal_class";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/stores/redux/hooks";

export const useAddNominalClassModalHandle = () => {
  const { t } = useTranslation();
  const courseId = useAppSelector((s) => s.common.course.selectedCourseId);

  const onAddNominalClass = async (data: any) => {
    try {
      const dataFormatted = {
        code: data.code,
        title: data.title,
        description: data.description,
        status: data.status,
        academic_year_id: Number(data.academic_year_id),
        major_id: Number(data.major_id),
        training_program_id: Number(data.training_program_id),
        course_id: courseId ?? 0,
      };
      const response = await NominalClassApi.createNominalClass(dataFormatted);

      if (response) {
        toast.success(
          t("train_ops.nominal_class.create_nominal_class_success"),
        );
      }
      return response;
    } catch (error) {
      console.error("Error in onAddNominalClass:", error);
      toast.error(t("train_ops.nominal_class.create_nominal_class_failed"));
      throw error;
    }
  };

  const onEditNominalClass = async (data: any) => {
    try {
      const response = await NominalClassApi.updateNominalClass({
        ...data,
        course_id: data.course_id || courseId || 0,
      });
      if (response) {
        toast.success(t("train_ops.nominal_class.edit_nominal_class_success"));
      }
      return response;
    } catch (error) {
      console.error("Error in onEditNominalClass:", error);
      toast.error(t("train_ops.nominal_class.edit_nominal_class_failed"));
      throw error;
    }
  };

  const getDetailNominalClass = async (id: number) => {
    try {
      const response = await NominalClassApi.getDetailNominalClass(id);
      return response;
    } catch (error) {
      console.error("Error in getDetailNominalClass:", error);
      toast.error(t("train_ops.nominal_class.get_detail_failed"));
      throw error;
    }
  };

  return { onAddNominalClass, onEditNominalClass, getDetailNominalClass };
};
