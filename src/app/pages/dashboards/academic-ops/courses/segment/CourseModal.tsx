import { Controller, useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";
import { UniCourse } from "@/apis/modules/uni_courses";
import { createCrudApi } from "@/apis/modules/crud_api_factory";

const departmentsApi = createCrudApi("departments");
const facultiesApi = createCrudApi("faculties");

const extractList = (res: unknown): any[] => {
  const r = res as any;
  const root = r?.data?.data ?? r?.data ?? {};
  return root.items ?? root.list ?? (Array.isArray(root) ? root : []);
};

type FormValues = {
  code: string;
  name: string;
  english_name: string;
  department_id: string;
  faculty_id: string;
  status: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  item?: UniCourse | null;
  onSubmit: (values: Partial<UniCourse>) => Promise<void>;
  isSubmitting?: boolean;
};

export default function CourseModal({
  open,
  onClose,
  item,
  onSubmit,
  isSubmitting = false,
}: Props) {
  const { t } = useTranslation();
  const isEdit = !!item;
  const [showExitWarning, setShowExitWarning] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    setValue,
    watch,
  } = useForm<FormValues>({
    defaultValues: {
      code: "",
      name: "",
      english_name: "",
      department_id: "",
      faculty_id: "",
      status: "active",
    },
  });

  // A course belongs to a Bộ môn; the Khoa is derived from that bộ môn.
  const { data: deptRes } = useQuery({
    queryKey: ["course-modal", "departments"],
    queryFn: () => departmentsApi.list({ per_page: 1000 }),
    enabled: open,
  });
  const { data: facultyRes } = useQuery({
    queryKey: ["course-modal", "faculties"],
    queryFn: () => facultiesApi.list({ per_page: 1000 }),
    enabled: open,
  });

  const departmentOptions = useMemo(
    () =>
      extractList(deptRes).map((d: any) => ({
        value: String(d.id),
        label: d.code ? `${d.title} (${d.code})` : d.title,
        facultyId: d.faculty_id != null ? String(d.faculty_id) : "",
      })),
    [deptRes],
  );
  const facultyNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of extractList(facultyRes)) {
      map[String(f.id)] = f.code ? `${f.title} (${f.code})` : f.title;
    }
    return map;
  }, [facultyRes]);

  const facultyId = watch("faculty_id");
  const facultyDisplay = facultyId ? (facultyNameById[facultyId] ?? `#${facultyId}`) : "";

  useEffect(() => {
    if (open && item) {
      reset({
        code: item.code ?? "",
        name: item.name ?? "",
        english_name: item.english_name ?? "",
        department_id: item.department_id != null ? String(item.department_id) : "",
        faculty_id: item.faculty_id != null ? String(item.faculty_id) : "",
        status: item.status ?? "active",
      });
    } else if (!open) {
      reset({
        code: "",
        name: "",
        english_name: "",
        department_id: "",
        faculty_id: "",
        status: "active",
      });
    }
  }, [open, item, reset]);

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({
      code: values.code.trim(),
      name: values.name.trim(),
      english_name: values.english_name?.trim() || undefined,
      department_id: values.department_id ? Number(values.department_id) : undefined,
      faculty_id: values.faculty_id ? Number(values.faculty_id) : undefined,
      status: values.status as UniCourse["status"],
    });
  };

  const handleClose = () => {
    if (isDirty && !isSubmitting) {
      setShowExitWarning(true);
    } else {
      reset();
      onClose();
    }
  };

  const formId = "course-modal-form";

  return (
    <>
      <UniModal
        open={open}
        onClose={handleClose}
        titleText={
          isEdit
            ? t("academic_ops.courses.edit_modal.title", "Cập nhật môn học")
            : t("academic_ops.courses.add_modal.title", "Thêm môn học")
        }
        size="lg"
        footer={
          <div className="flex w-full items-center gap-3">
            <UniButton variant="outline" onClick={handleClose} className="w-36" type="button">
              {t("academic_ops.common.cancel", "Hủy")}
            </UniButton>
            <UniButton
              variant="primary"
              className="flex-1"
              type="submit"
              form={formId}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t("academic_ops.common.saving", "Đang lưu...")
                : isEdit
                  ? t("academic_ops.common.save", "Lưu")
                  : t("academic_ops.common.create", "Tạo mới")}
            </UniButton>
          </div>
        }
      >
        <form id={formId} onSubmit={handleSubmit(handleFormSubmit)}>
          <UniFormSection>
            <div className="grid grid-cols-1 gap-4">
              <UniInputForm
                label={t("academic_ops.courses.form.code.label", "Mã môn học")}
                required
                type="text"
                placeholder={t("academic_ops.courses.form.code.placeholder", "VD: MATH101")}
                error={errors.code?.message}
                {...register("code", {
                  required: t("academic_ops.courses.form.code.required", "Vui lòng nhập mã môn học") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.courses.form.name.label", "Tên môn học")}
                required
                type="text"
                placeholder={t("academic_ops.courses.form.name.placeholder", "VD: Toán cao cấp")}
                error={errors.name?.message}
                {...register("name", {
                  required: t("academic_ops.courses.form.name.required", "Vui lòng nhập tên môn học") as string,
                })}
              />

              <UniInputForm
                label={t("academic_ops.courses.form.english_name.label", "Tên tiếng Anh")}
                type="text"
                placeholder={t("academic_ops.courses.form.english_name.placeholder", "VD: Advanced Mathematics")}
                error={errors.english_name?.message}
                {...register("english_name")}
              />

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.courses.form.department.label", "Bộ môn")}
                </div>
                <Controller
                  control={control}
                  name="department_id"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.courses.form.department.placeholder", "Chọn bộ môn")}
                      options={departmentOptions}
                      value={value}
                      onChange={(v) => {
                        const id = v as string;
                        onChange(id);
                        const dept = departmentOptions.find((o) => o.value === id);
                        setValue("faculty_id", dept?.facultyId ?? "", {
                          shouldDirty: true,
                        });
                      }}
                    />
                  )}
                />
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.courses.form.faculty.label", "Khoa")}
                </div>
                <input
                  type="text"
                  readOnly
                  value={facultyDisplay}
                  placeholder={t("academic_ops.courses.form.faculty.auto", "Tự động theo bộ môn")}
                  className="dark:border-dark-500 dark:bg-dark-700 dark:text-dark-200 h-11 w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600"
                />
              </div>

              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("academic_ops.courses.form.status.label", "Trạng thái")}{" "}
                  <span className="text-red-500">*</span>
                </div>
                <Controller
                  control={control}
                  name="status"
                  render={({ field: { value, onChange } }) => (
                    <UniSelectForm
                      placeholder={t("academic_ops.courses.form.status.placeholder", "Chọn trạng thái")}
                      options={[
                        { value: "active", label: t("academic_ops.common.status_active", "Hoạt động") },
                        { value: "inactive", label: t("academic_ops.common.status_inactive", "Ngừng") },
                      ]}
                      value={value}
                      onChange={(v) => onChange(v as string)}
                    />
                  )}
                />
              </div>
            </div>
          </UniFormSection>
        </form>
      </UniModal>

      <ExitWarningModal
        open={showExitWarning}
        onClose={() => setShowExitWarning(false)}
        onConfirm={() => {
          setShowExitWarning(false);
          reset();
          onClose();
        }}
      />
    </>
  );
}
