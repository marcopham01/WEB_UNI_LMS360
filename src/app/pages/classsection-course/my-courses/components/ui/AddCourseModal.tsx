import React, { forwardRef, useImperativeHandle, useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import UniFormSection from "@/components/shared/UniFormSection";

import { AddCourseModalFormData } from "../../type";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import CoursesApi from "@/apis/modules/courses";
import { toast } from "sonner";

export interface AddCourseModalRef {
  showModal: (type: ProgramType) => void;
  hideModal: () => void;
}

interface AddCourseModalProps {
  onSuccess?: () => void;
}

export type ProgramType = "theo_chinh_khoa_truong" | "mo_rong_tu_do";

const AddCourseModal = forwardRef<AddCourseModalRef, AddCourseModalProps>(
  ({ onSuccess }, ref) => {
    const { t } = useTranslation();

    const [open, setOpen] = useState(false);
    const [programType, setProgramType] = useState<ProgramType>(
      "theo_chinh_khoa_truong",
    );
    const [fieldOptions, setFieldOptions] = useState<any[]>([]);
    const [facultyOptions, setFacultyOptions] = useState<any[]>([]);
    const [departmentOptions, setDepartmentOptions] = useState<any[]>([]);
    const [subjectOptions, setSubjectOptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const {
      control,
      handleSubmit,
      formState: { errors },
    } = useForm<AddCourseModalFormData>();

    useImperativeHandle(ref, () => ({
      showModal,
      hideModal,
    }));
    const showModal = (type: ProgramType) => {
      setProgramType(type);
      setOpen(true);
    };

    const hideModal = () => {
      setOpen(false);
    };

    const onSubmit = async (values: AddCourseModalFormData) => {
      try {
        setLoading(true);
        await CoursesApi.createCourse(values);
        toast.success(
          t("classsection_course.my_courses.course_created_success"),
        );
        onSuccess?.();
        hideModal();
      } catch (error) {
        toast.error(t("classsection_course.my_courses.course_created_error"));
      } finally {
        setLoading(false);
      }
    };

    return (
      <UniModal
        open={open}
        onClose={hideModal}
        size="xl"
        titleText={t("classsection_course.my_courses.add_new_course")}
        footer={
          <div className="flex w-full items-center justify-end gap-3">
            <UniButton
              variant="outline"
              onClick={hideModal}
              disabled={loading}
              type="button"
            >
              {t("common.cancel")}
            </UniButton>
            <UniButton
              variant="primary"
              onClick={handleSubmit(onSubmit)}
              disabled={loading}
              type="button"
            >
              {t("common.add")}
            </UniButton>
          </div>
        }
      >
        <UniFormSection>
          <form className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {/* Tên khoá học */}
              <Controller
                name="course_name"
                control={control}
                rules={{
                  required: t(
                    "classsection_course.my_courses.course_name_required",
                  ),
                }}
                render={({ field }) => (
                  <UniInputForm
                    {...field}
                    required
                    label={t("classsection_course.my_courses.course_name")}
                    placeholder={t(
                      "classsection_course.my_courses.course_name_placeholder",
                    )}
                    error={errors.course_name?.message}
                  />
                )}
              />

              {/* Mã khoá học */}
              <Controller
                name="course_code"
                control={control}
                rules={{
                  required: t(
                    "classsection_course.my_courses.course_code_required",
                  ),
                }}
                render={({ field }) => (
                  <UniInputForm
                    {...field}
                    required
                    label={t("classsection_course.my_courses.course_code")}
                    placeholder={t(
                      "classsection_course.my_courses.course_code_placeholder",
                    )}
                    error={errors.course_code?.message}
                  />
                )}
              />

              {/* Mô tả khoá học */}
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <UniInputForm
                    {...field}
                    label={t("classsection_course.my_courses.description")}
                    placeholder={t(
                      "classsection_course.my_courses.description_placeholder",
                    )}
                    error={errors.description?.message}
                    rows={4}
                    type="textarea"
                  />
                )}
              />

              {/* Ảnh đại diện khoá học (nếu có) */}
              <Controller
                name="avatar"
                control={control}
                render={({ field }) => (
                  <UniInputForm
                    {...field}
                    type="file"
                    label={t("classsection_course.my_courses.image")}
                    accept="image/jpeg,image/png,image/jpg"
                    error={errors.avatar?.message}
                    multiple={false}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        field.onChange(file);
                      }
                    }}
                  />
                )}
              />

              {/* Nội dung chương trình khoá học */}
              <Controller
                name="program_type"
                control={control}
                render={({ field }) => (
                  <UniInputForm
                    {...field}
                    label={t("classsection_course.my_courses.program_type")}
                    placeholder={t(
                      "classsection_course.my_courses.program_type_placeholder",
                    )}
                    error={errors.program_type?.message}
                    type="select"
                    options={[
                      {
                        label: t(
                          "classsection_course.my_courses.chuong_trinh_chinh_khoa",
                        ),
                        value: "theo_chinh_khoa_truong",
                      },
                      {
                        label: t(
                          "classsection_course.my_courses.chuong_trinh_mo_rong_tu_do",
                        ),
                        value: "mo_rong_tu_do",
                      },
                    ]}
                    value={programType}
                    disabled={true}
                  />
                )}
              />

              {/* Lĩnh vực thuộc về */}
              {programType === "mo_rong_tu_do" && (
                <Controller
                  name="field_id"
                  control={control}
                  rules={{
                    required: t(
                      "classsection_course.my_courses.field_required",
                    ),
                  }}
                  render={({ field }) => (
                    <UniInputForm
                      {...field}
                      label={t("classsection_course.my_courses.field")}
                      placeholder={t(
                        "classsection_course.my_courses.field_placeholder",
                      )}
                      type="select"
                      options={fieldOptions}
                      value={field.value}
                      onChange={field.onChange}
                      required
                      error={errors.field_id?.message}
                    />
                  )}
                />
              )}

              {/* Thuộc khoa */}
              {programType === "theo_chinh_khoa_truong" && (
                <Controller
                  name="faculty_id"
                  control={control}
                  // rules={{
                  //   required: t(
                  //     "classsection_course.my_courses.faculty_required",
                  //   ),
                  // }}
                  render={({ field }) => (
                    <UniInputForm
                      {...field}
                      label={t("classsection_course.my_courses.faculty")}
                      placeholder={t(
                        "classsection_course.my_courses.faculty_placeholder",
                      )}
                      type="select"
                      options={facultyOptions}
                      value={field.value}
                      onChange={field.onChange}
                      required
                      error={errors.faculty_id?.message}
                    />
                  )}
                />
              )}

              {/* Thuộc bộ môn */}
              {programType === "theo_chinh_khoa_truong" && (
                <Controller
                  name="department_id"
                  control={control}
                  // rules={{
                  //   required: t(
                  //     "classsection_course.my_courses.department_required",
                  //   ),
                  // }}
                  render={({ field }) => (
                    <UniInputForm
                      {...field}
                      label={t("classsection_course.my_courses.department")}
                      placeholder={t(
                        "classsection_course.my_courses.department_placeholder",
                      )}
                      type="select"
                      options={departmentOptions}
                      value={field.value}
                      onChange={field.onChange}
                      required
                      error={errors.department_id?.message}
                    />
                  )}
                />
              )}

              {/* Thuộc môn học */}
              {programType === "theo_chinh_khoa_truong" && (
                <Controller
                  name="subject_id"
                  control={control}
                  // rules={{
                  //   required: t(
                  //     "classsection_course.my_courses.subject_required",
                  //   ),
                  // }}
                  render={({ field }) => (
                    <UniInputForm
                      {...field}
                      label={t("classsection_course.my_courses.subject")}
                      placeholder={t(
                        "classsection_course.my_courses.subject_placeholder",
                      )}
                      type="select"
                      options={subjectOptions}
                      value={field.value}
                      onChange={field.onChange}
                      required
                      error={errors.subject_id?.message}
                    />
                  )}
                />
              )}
            </div>
          </form>
        </UniFormSection>
      </UniModal>
    );
  },
);

AddCourseModal.displayName = "AddCourseModal";
export default AddCourseModal;
