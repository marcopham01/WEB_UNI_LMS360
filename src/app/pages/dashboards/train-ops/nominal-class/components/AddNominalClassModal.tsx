import {
  forwardRef,
  useImperativeHandle,
  useState,
  useEffect,
  useMemo,
} from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { UniModal } from "@/components/shared";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { UniButton } from "@/components/shared/UniButton";
import {
  AddNominalClassModalRef,
  AddNominalClassModalMode,
  MajorOption,
  ProgramOption,
} from "../type";
import UniFormSection from "@/components/shared/UniFormSection";
// Import service hooks
import useFaculties from "@/app/pages/management-user/services/useFaculties";
import useMajors from "@/app/pages/management-user/services/useMajors";
import useTrainingPrograms from "@/app/pages/management-user/services/useTrainingPrograms";
import useAcademicYears from "@/app/pages/management-user/services/useAcademicYears";
import { useLecturers } from "@/hooks/useLecturers";
import { useAddNominalClassModalHandle } from "../hooks/useAddNominalClassModalHandle";

const FORM_DEFAULT_VALUES = {
  code: "",
  title: "",
  faculty_id: "",
  major_id: "",
  training_program_id: "",
  training_year_coefficient: "",
  academic_year_id: "",
  admission_year: "",
  course_name: "",
  homeroom_teacher_id: "",
  expected_graduation_date: "",
  description: "",
  status: "active" as "active" | "inactive",
};

interface AddNominalClassModalProps {
  onSuccess?: () => void;
}

const AddNominalClassModal = forwardRef<
  AddNominalClassModalRef,
  AddNominalClassModalProps
>(({ onSuccess }, ref) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AddNominalClassModalMode>("add");
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);

  // Hooks
  const { onAddNominalClass, onEditNominalClass, getDetailNominalClass } =
    useAddNominalClassModalHandle();

  // API data hooks — per_page: -1 to load ALL records (not just first 10)
  const { faculties, isLoading: facultiesLoading } = useFaculties({ per_page: -1 });
  const { majors, isLoading: majorsLoading } = useMajors({
    per_page: -1,
    status: "active",
  });
  const { trainingPrograms, isLoading: trainingProgramsLoading } =
    useTrainingPrograms({
      per_page: -1,
    });
  const { academicYearOptions, isLoading: academicYearsLoading } =
    useAcademicYears();
  const { data: lecturersResponse, isLoading: lecturersLoading } = useLecturers(
    {
      perPage: -1,
    },
  );
  // API returns {data:{items:[...]}} — not data.lecturers
  const lecturers = lecturersResponse?.data?.items ?? lecturersResponse?.data?.lecturers ?? [];

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<typeof FORM_DEFAULT_VALUES>({
    defaultValues: FORM_DEFAULT_VALUES,
  });

  const selectedFacultyId = watch("faculty_id");
  const selectedMajorId = watch("major_id");

  // Transform API data to dropdown options using useMemo for performance
  const facultyOptions = useMemo(
    () =>
      faculties?.map((faculty) => ({
        value: faculty.id.toString(),
        label: faculty.title,
      })) || [],
    [faculties],
  );

  const majorOptions: MajorOption[] = useMemo(
    () =>
      majors?.map((major) => ({
        id: major.id.toString(),
        value: major.id.toString(),
        label: major.title,
        name: major.title,
        faculty_id: major.faculty_id?.toString() || "",
      })) || [],
    [majors],
  );

  const programOptions: ProgramOption[] = useMemo(
    () =>
      trainingPrograms?.map((program) => ({
        id: program.id.toString(),
        value: program.id.toString(),
        label: program.program_name,
        name: program.program_name,
        major_id: program.major_id?.toString() || "",
        training_years: program.training_years || 0,
        program_type: program.program_type || "Theo CTĐT",
        training_structure: program.training_structure || "Theo CTĐT",
        training_level: program.training_level || "Theo CTĐT",
        training_system: program.training_system || "Theo CTĐT",
        training_method: program.training_method || "Theo CTĐT",
        degree: program.degree || "Theo CTĐT",
        total_credits: program.total_credits || 0,
      })) || [],
    [trainingPrograms],
  );

  // Filter majors by selected faculty
  const filteredMajorOptions = useMemo(
    () =>
      selectedFacultyId
        ? majorOptions.filter((m) => m.faculty_id === selectedFacultyId)
        : majorOptions,
    [majorOptions, selectedFacultyId],
  );

  // Filter training programs by selected major
  const filteredProgramOptions = useMemo(
    () =>
      selectedMajorId
        ? programOptions.filter((p) => p.major_id === selectedMajorId)
        : programOptions,
    [programOptions, selectedMajorId],
  );

  const lecturerOptions = useMemo(
    () =>
      lecturers?.map((lecturer: any) => ({
        value: lecturer.id.toString(),
        label: lecturer.user_fullname || lecturer.fullname || lecturer.name || `GV#${lecturer.id}`,
      })) || [],
    [lecturers],
  );

  // Reset major & program when faculty changes
  useEffect(() => {
    setValue("major_id", "");
    setValue("training_program_id", "");
  }, [selectedFacultyId, setValue]);

  // Reset program when major changes
  useEffect(() => {
    setValue("training_program_id", "");
  }, [selectedMajorId, setValue]);

  useImperativeHandle(ref, () => ({
    show: async (modalMode = "add", data) => {
      setMode(modalMode);
      setCurrentId(data?.id || null);

      if (modalMode === "edit" && data?.id) {
        setDetailLoading(true);
        try {
          const detailData = await getDetailNominalClass(data.id);
          // Map the detail data to form format
          const formData = {
            code: detailData.nominal_class.code,
            title: detailData.nominal_class.title,
            description: detailData.nominal_class.description || "",
            status: (detailData.nominal_class.status === "inactive"
              ? "inactive"
              : "active") as "active" | "inactive",
            academic_year_id:
              detailData.nominal_class.academic_year_id?.toString() || "",
            major_id: detailData.nominal_class.major_id?.toString() || "",
            training_program_id:
              detailData.nominal_class.program_id?.toString() || "",
            faculty_id: "",
            homeroom_teacher_id: "",
            expected_graduation_date: "",
            course_name: "",
            training_year_coefficient: "",
            admission_year: "",
          };
          reset(formData);
        } catch (error) {
          console.error("Error fetching detail data:", error);
          reset();
        } finally {
          setDetailLoading(false);
        }
      } else if (data) {
        reset(data as any);
      } else {
        reset();
      }
      setOpen(true);
    },
    hide: () => setOpen(false),
  }));

  const onSubmit = async (data: typeof FORM_DEFAULT_VALUES) => {
    setLoading(true);
    try {
      let response;
      if (mode === "edit" && currentId) {
        const editData = {
          id: currentId,
          ...data,
          academic_year_id: Number(data.academic_year_id),
          major_id: Number(data.major_id),
          training_program_id: Number(data.training_program_id),
        };
        response = await onEditNominalClass(editData);
      } else {
        response = await onAddNominalClass(data);
      }

      onSuccess?.();
      setOpen(false);
      reset();
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    reset();
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={
        mode === "add"
          ? t("train_ops.nominal_class.modal.add_title")
          : t("train_ops.nominal_class.modal.edit_title")
      }
      size="xl"
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          <UniButton
            variant="outline"
            onClick={handleClose}
            disabled={loading}
            type="button"
          >
            {t("train_ops.nominal_class.modal.buttons.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
            type="button"
          >
            {loading
              ? t("train_ops.nominal_class.modal.buttons.processing")
              : mode === "add"
                ? t("train_ops.nominal_class.modal.buttons.add")
                : t("train_ops.nominal_class.modal.buttons.update")}
          </UniButton>
        </div>
      }
    >
      <UniFormSection>
        {detailLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
              <p className="mt-2 text-sm text-gray-600">
                {t("train_ops.nominal_class.loading_detail")}
              </p>
            </div>
          </div>
        ) : (
          <form className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {/* Mã lớp danh nghĩa */}
              <Controller
                name="code"
                control={control}
                rules={{
                  required: t(
                    "train_ops.nominal_class.modal.fields.code_required",
                  ),
                }}
                render={({ field }) => (
                  <UniInputForm
                    {...field}
                    label={t("train_ops.nominal_class.modal.fields.code")}
                    placeholder={t(
                      "train_ops.nominal_class.modal.fields.code_placeholder",
                    )}
                    error={errors.code?.message}
                  />
                )}
              />

              {/* Tên lớp danh nghĩa */}
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <UniInputForm
                    {...field}
                    label={t("train_ops.nominal_class.modal.fields.title")}
                    placeholder={t(
                      "train_ops.nominal_class.modal.fields.title_placeholder",
                    )}
                  />
                )}
              />

              {/* Thuộc khoa */}
              <Controller
                name="faculty_id"
                control={control}
                rules={{
                  required: t(
                    "train_ops.nominal_class.modal.fields.faculty_required",
                  ),
                }}
                render={({ field }) => (
                  <div>
                    <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                      {t("train_ops.nominal_class.modal.fields.faculty")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1.5">
                      <UniSelectForm
                        {...field}
                        placeholder={t(
                          "train_ops.nominal_class.modal.fields.faculty_placeholder",
                        )}
                        options={facultyOptions}
                        disabled={facultiesLoading}
                      />
                    </div>
                    {errors.faculty_id && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.faculty_id.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Thuộc ngành */}
              <Controller
                name="major_id"
                control={control}
                rules={{
                  required: t(
                    "train_ops.nominal_class.modal.fields.major_required",
                  ),
                }}
                render={({ field }) => (
                  <div>
                    <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                      {t("train_ops.nominal_class.modal.fields.major")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1.5">
                      <UniSelectForm
                        {...field}
                        placeholder={t(
                          "train_ops.nominal_class.modal.fields.major_placeholder",
                        )}
                        options={filteredMajorOptions}
                        disabled={majorsLoading || !selectedFacultyId}
                      />
                    </div>
                    {errors.major_id && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.major_id.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Thuộc chương trình đào tạo */}
              <Controller
                name="training_program_id"
                control={control}
                rules={{
                  required: t(
                    "train_ops.nominal_class.modal.fields.program_required",
                  ),
                }}
                render={({ field }) => (
                  <div>
                    <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                      {t("train_ops.nominal_class.modal.fields.program")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1.5">
                      <UniSelectForm
                        {...field}
                        placeholder={t(
                          "train_ops.nominal_class.modal.fields.program_placeholder",
                        )}
                        options={filteredProgramOptions}
                        disabled={trainingProgramsLoading || !selectedMajorId}
                      />
                    </div>
                    {errors.training_program_id && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.training_program_id.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Loại hình chương trình */}
              <UniInputForm
                className="w-1/2"
                label={t("train_ops.nominal_class.modal.fields.program_type")}
                value="Theo CTĐT"
                disabled
              />

              {/* Thời gian áp dụng CTĐT */}
              <div className="grid grid-cols-2 gap-6">
                {/* Từ năm học */}
                <UniInputForm
                  label={t(
                    "train_ops.nominal_class.modal.fields.from_academic_year",
                  )}
                  value="Theo CTĐT"
                  disabled
                />

                {/* Đến năm học */}
                <UniInputForm
                  label={t(
                    "train_ops.nominal_class.modal.fields.to_academic_year",
                  )}
                  value="Theo CTĐT"
                  disabled
                />
              </div>

              {/* Hệ số năm đào tạo và Chọn niên khóa */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Hệ số năm đào tạo */}
                <Controller
                  name="training_year_coefficient"
                  control={control}
                  render={({ field }) => (
                    <UniInputForm
                      label={t(
                        "train_ops.nominal_class.modal.fields.training_year_coefficient",
                      )}
                      value="Theo CTĐT"
                      disabled
                    />
                  )}
                />

                {/* Chọn niên khóa */}
                <Controller
                  name="academic_year_id"
                  rules={{
                    required: t(
                      "train_ops.nominal_class.modal.fields.academic_year_required",
                    ),
                  }}
                  control={control}
                  render={({ field }) => (
                    <div>
                      <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                        {t(
                          "train_ops.nominal_class.modal.fields.academic_year",
                        )}{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="mt-1.5">
                        <UniSelectForm
                          {...field}
                          placeholder={t(
                            "train_ops.nominal_class.modal.fields.academic_year_placeholder",
                          )}
                          options={academicYearOptions}
                          disabled={academicYearsLoading}
                        />
                      </div>
                      {errors.academic_year_id && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.academic_year_id.message}
                        </p>
                      )}
                    </div>
                  )}
                />
              </div>

              {/* Khóa nhập học và Tên/Mã khóa */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Controller
                  name="admission_year"
                  control={control}
                  render={({ field }) => (
                    <UniInputForm
                      label={t(
                        "train_ops.nominal_class.modal.fields.admission_year",
                      )}
                      value={t(
                        "train_ops.nominal_class.modal.fields.admission_year_placeholder",
                      )}
                      disabled
                    />
                  )}
                />

                {/* Tên/Mã khóa */}
                <Controller
                  name="course_name"
                  control={control}
                  render={({ field }) => (
                    <div>
                      <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                        {t("train_ops.nominal_class.modal.fields.course_name")}
                      </label>
                      <div className="mt-1.5">
                        <UniInputForm
                          {...field}
                          placeholder={t(
                            "train_ops.nominal_class.modal.fields.course_name_placeholder",
                          )}
                        />
                      </div>
                    </div>
                  )}
                />
              </div>

              {/* Thông tin chương trình đào tạo */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* Cấu trúc đào tạo */}
                <UniInputForm
                  label={t(
                    "train_ops.nominal_class.modal.fields.training_structure",
                  )}
                  value="Theo CTĐT"
                  disabled
                />

                {/* Trình độ đào tạo */}
                <UniInputForm
                  label={t(
                    "train_ops.nominal_class.modal.fields.training_level",
                  )}
                  value="Theo CTĐT"
                  disabled
                />

                {/* Hệ đào tạo */}
                <UniInputForm
                  label={t(
                    "train_ops.nominal_class.modal.fields.training_system",
                  )}
                  value="Theo CTĐT"
                  disabled
                />
              </div>

              {/* Hình thức đào tạo, Văn bằng, Tổng số tín chỉ */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* Hình thức đào tạo */}
                <UniInputForm
                  label={t(
                    "train_ops.nominal_class.modal.fields.training_method",
                  )}
                  value="Theo CTĐT"
                  disabled
                />

                {/* Văn bằng */}
                <UniInputForm
                  label={t("train_ops.nominal_class.modal.fields.degree")}
                  value="Theo CTĐT"
                  disabled
                />

                {/* Tổng số tín chỉ */}
                <UniInputForm
                  label={t(
                    "train_ops.nominal_class.modal.fields.total_credits",
                  )}
                  value="Theo CTĐT"
                  disabled
                />
              </div>

              {/* Giảng viên chủ nhiệm */}
              <Controller
                name="homeroom_teacher_id"
                control={control}
                rules={{
                  required: t(
                    "train_ops.nominal_class.modal.fields.homeroom_teacher_required",
                  ),
                }}
                render={({ field }) => (
                  <div>
                    <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                      {t(
                        "train_ops.nominal_class.modal.fields.homeroom_teacher",
                      )}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1.5">
                      <UniSelectForm
                        {...field}
                        placeholder={t(
                          "train_ops.nominal_class.modal.fields.homeroom_teacher_placeholder",
                        )}
                        options={lecturerOptions}
                        disabled={lecturersLoading}
                      />
                    </div>
                    {errors.homeroom_teacher_id && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.homeroom_teacher_id.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Trạng thái */}
              <Controller
                name="status"
                control={control}
                rules={{
                  required: t(
                    "train_ops.nominal_class.modal.fields.status_required",
                  ),
                }}
                render={({ field }) => (
                  <div>
                    <label className="dark:text-dark-200 text-sm font-medium text-gray-700">
                      {t("train_ops.nominal_class.modal.fields.status")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1.5">
                      <UniSelectForm
                        {...field}
                        placeholder={t(
                          "train_ops.nominal_class.modal.fields.status_placeholder",
                        )}
                        options={[
                          {
                            value: "active",
                            label: t(
                              "train_ops.nominal_class.modal.options.status.active",
                            ),
                          },
                          {
                            value: "inactive",
                            label: t(
                              "train_ops.nominal_class.modal.options.status.inactive",
                            ),
                          },
                        ]}
                      />
                    </div>
                    {errors.status && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.status.message}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>

            {/* Ngày tốt nghiệp dự kiến */}
            <Controller
              name="expected_graduation_date"
              control={control}
              render={({ field }) => (
                <UniInputForm
                  {...field}
                  label={t(
                    "train_ops.nominal_class.modal.fields.expected_graduation_date",
                  )}
                  placeholder={t(
                    "train_ops.nominal_class.modal.fields.expected_graduation_date_placeholder",
                  )}
                  type="date"
                />
              )}
            />

            {/* Ghi chú */}
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <UniInputForm
                  {...field}
                  label={t("train_ops.nominal_class.modal.fields.description")}
                  placeholder={t(
                    "train_ops.nominal_class.modal.fields.description_placeholder",
                  )}
                  component="textarea"
                  className="min-h-[100px]"
                />
              )}
            />
          </form>
        )}
      </UniFormSection>
    </UniModal>
  );
});

AddNominalClassModal.displayName = "AddNominalClassModal";

export default AddNominalClassModal;
