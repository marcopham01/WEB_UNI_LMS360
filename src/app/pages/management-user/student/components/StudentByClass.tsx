import { useTranslation } from "react-i18next";
import { useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui";
import { UniButton } from "@/components/shared/UniButton";
import { UniSelect } from "@/components/shared/select/UniSelect";
import {
  ConfirmModal,
  ConfirmMessages,
} from "@/components/shared/ConfirmModal";
import InputGroup from "../../components/InputGroup";
import StudentTable from "./student-table";
import useStudent from "../../services/useStudent";
import useFaculty from "../../services/useFaculty";
import useMajor from "../../services/useMajor";
import useManageStudent from "../hooks/useManageStudent";
import { Student } from "@/apis/modules/students";

// Import icons
import DiagramsIcon from "@/assets/manage-user-icons/diagrams-icon.svg";
import MajorIcon from "@/assets/manage-user-icons/major-icon.svg";
import BookIcon from "@/assets/manage-user-icons/book-icon.svg";
import NoteIcon from "@/assets/manage-user-icons/note-icon.svg";
import CardIcon from "@/assets/manage-user-icons/card-icon.svg";
import NoteBookIcon from "@/assets/manage-user-icons/note-book-icon.svg";
import ArrowLeftIcon from "@heroicons/react/24/outline/ArrowLeftIcon";
// Types
interface FormData {
  faculty: string;
  major: string;
  trainingProgram: string;
  academicYear: string;
  nominalClass: string;
}

export default function StudentByClass() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState<string>("");
  const [major, setMajor] = useState<string>("");
  const [trainingProgram, setTrainingProgram] = useState<string>("");
  const [academicYear, setAcademicYear] = useState<string>("");
  const [nominalClass, setNominalClass] = useState<string>("");
  const [showResults, setShowResults] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [showSingleDeleteConfirm, setShowSingleDeleteConfirm] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { faculties, isLoading: isLoadingFaculties } = useFaculty();
  const { majors, isLoading: isLoadingMajors } = useMajor();
  const { deleteStudentService, deleteMultipleStudentService } =
    useManageStudent();

  const {
    students,
    pagination,
    error: studentError,
    fetchStudents,
  } = useStudent({
    page_id: currentPage,
    per_page: 20,
    faculty_id: faculty ? parseInt(faculty) : undefined,
    major_id: major ? parseInt(major) : undefined,
    training_program: trainingProgram || undefined,
    academic_year: academicYear || undefined,
    nominal_class: nominalClass || undefined,
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      faculty: "",
      major: "",
      trainingProgram: "",
      academicYear: "",
      nominalClass: "",
    },
  });

  const onSubmit = (data: FormData) => {
    setFaculty(data.faculty || "");
    setMajor(data.major || "");
    setTrainingProgram(data.trainingProgram || "");
    setAcademicYear(data.academicYear || "");
    setNominalClass(data.nominalClass || "");
    setCurrentPage(1);
    setShowResults(true);

    // Fetch students with new filters (all fields are optional)
    fetchStudents({
      page_id: 1,
      per_page: 20,
      faculty_id: data.faculty ? parseInt(data.faculty) : undefined,
      major_id: data.major ? parseInt(data.major) : undefined,
      training_program: data.trainingProgram || undefined,
      academic_year: data.academicYear || undefined,
      nominal_class: data.nominalClass || undefined,
    });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchStudents({
      page_id: page,
      per_page: 20,
      faculty_id: faculty ? parseInt(faculty) : undefined,
      major_id: major ? parseInt(major) : undefined,
      training_program: trainingProgram || undefined,
      academic_year: academicYear || undefined,
      nominal_class: nominalClass || undefined,
    });
  };

  // Action handlers for table buttons
  const handleViewStudent = useCallback(
    (student: Student) => {
      navigate(`/management-user/student/detail/${student.id}`);
    },
    [navigate],
  );

  const handleEditStudent = useCallback(
    (student: Student) => {
      navigate(`/management-user/student/detail/${student.id}?mode=edit`);
    },
    [navigate],
  );

  const handleConfirmDeleteStudent = useCallback((student: Student) => {
    setStudentToDelete(student);
    setShowSingleDeleteConfirm(true);
  }, []);

  const handleConfirmSingleDelete = useCallback(async () => {
    if (!studentToDelete) return;

    try {
      setIsDeleting(true);
      await deleteStudentService({ student_id: studentToDelete.id });
      await fetchStudents({
        page_id: currentPage,
        per_page: 20,
        faculty_id: faculty ? parseInt(faculty) : undefined,
        major_id: major ? parseInt(major) : undefined,
        training_program: trainingProgram || undefined,
        academic_year: academicYear || undefined,
        nominal_class: nominalClass || undefined,
      });
      setShowSingleDeleteConfirm(false);
      setStudentToDelete(null);
    } catch (error) {
      console.error("Error deleting student:", error);
    } finally {
      setIsDeleting(false);
    }
  }, [
    studentToDelete,
    deleteStudentService,
    fetchStudents,
    currentPage,
    faculty,
    major,
    trainingProgram,
    academicYear,
    nominalClass,
  ]);

  const handleCancelSingleDelete = useCallback(() => {
    setShowSingleDeleteConfirm(false);
    setStudentToDelete(null);
  }, []);

  // Custom messages for single delete confirmation
  const singleDeleteConfirmMessages: ConfirmMessages = {
    pending: {
      title: t(
        "management_user_page.student.confirm_single_delete.title_pending",
      ),
      description: t(
        "management_user_page.student.confirm_single_delete.description_pending",
        {
          name: studentToDelete?.fullname || "",
        },
      ),
      actionText: t(
        "management_user_page.student.confirm_single_delete.action_pending",
      ),
    },
    success: {
      title: t(
        "management_user_page.student.confirm_single_delete.title_success",
      ),
      description: t(
        "management_user_page.student.confirm_single_delete.description_success",
        {
          name: studentToDelete?.fullname || "",
        },
      ),
      actionText: t(
        "management_user_page.student.confirm_single_delete.action_success",
      ),
    },
    error: {
      title: t(
        "management_user_page.student.confirm_single_delete.title_error",
      ),
      description: t(
        "management_user_page.student.confirm_single_delete.description_error",
      ),
      actionText: t(
        "management_user_page.student.confirm_single_delete.action_error",
      ),
    },
  };

  const handleDeleteStudents = useCallback(
    async (students: Student[]) => {
      const studentIds = students.map((student) => student.id);
      await deleteMultipleStudentService(studentIds);
      await fetchStudents({
        page_id: currentPage,
        per_page: 20,
        faculty_id: faculty ? parseInt(faculty) : undefined,
        major_id: major ? parseInt(major) : undefined,
        training_program: trainingProgram || undefined,
        academic_year: academicYear || undefined,
        nominal_class: nominalClass || undefined,
      });
    },
    [
      deleteMultipleStudentService,
      fetchStudents,
      currentPage,
      faculty,
      major,
      trainingProgram,
      academicYear,
      nominalClass,
    ],
  );

  // Handle selection change from table
  const handleSelectionChange = useCallback((selectedStudents: Student[]) => {
    setSelectedStudents(selectedStudents);
  }, []);

  const trainingPrograms = [
    {
      value: "advanced",
      label: "Cử nhân Khoa học máy tính - Chương trình tiên tiến",
    },
    {
      value: "standard",
      label: "Cử nhân Khoa học máy tính - Chương trình chuẩn",
    },
    {
      value: "international",
      label: "Cử nhân Khoa học máy tính - Chương trình quốc tế",
    },
  ];

  const academicYears = [
    { value: "2020-2024", label: "2020-2024" },
    { value: "2021-2025", label: "2021-2025" },
    { value: "2022-2026", label: "2022-2026" },
    { value: "2023-2027", label: "2023-2027" },
  ];

  const nominalClasses = [
    { value: "KHMT-TT-K66-1", label: "KHMT-TT-K66-1" },
    { value: "KHMT-TT-K66-2", label: "KHMT-TT-K66-2" },
    { value: "KHMT-TT-K67-1", label: "KHMT-TT-K67-1" },
    { value: "KHMT-TT-K67-2", label: "KHMT-TT-K67-2" },
  ];

  // Transform faculties data to options format
  const facultyOptions = [
    { label: "Tất cả các khoa", value: "" },
    ...faculties.map((faculty: any) => ({
      label: faculty.title || faculty.faculty_name || faculty.name || `Khoa ${faculty.id}`,
      value: faculty.id?.toString() || "",
    })),
  ];

  // Transform majors data to options format
  const majorOptions = [
    { label: "Tất cả các ngành", value: "" },
    ...majors.map((major: any) => ({
      label: major.title || major.major_name || major.name || `Ngành ${major.id}`,
      value: major.id?.toString() || "",
    })),
  ];

  const trainingProgramOptions = [
    { label: "", value: "", disabled: true },
    ...trainingPrograms,
  ];

  const academicYearOptions = [
    { label: "", value: "", disabled: true },
    ...academicYears,
  ];

  const nominalClassOptions = [
    { label: "", value: "", disabled: true },
    ...nominalClasses,
  ];

  return (
    <div className="space-y-6">
      {/* select to continue */}
      {!showResults && (
        <div className="w-[440px] text-start">
          <h2 className="mb-6 text-xl font-semibold text-gray-800 dark:text-gray-200">
            {t("management_user_page.student.choose_to_continue")}
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto max-w-2xl space-y-6"
          >
            {/* Faculty Selection */}
            <InputGroup
              label={t("management_user_page.student.choose_faculty")}
              icon={DiagramsIcon}
              height="h-14"
              error={errors.faculty?.message}
              children={
                <Controller
                  name="faculty"
                  control={control}
                  rules={{}}
                  render={({ field: { onChange, value } }) => (
                    <UniSelect
                      value={value}
                      onChange={onChange}
                      options={
                        isLoadingFaculties
                          ? [
                              {
                                label: t("common.loading"),
                                value: "",
                                disabled: true,
                              },
                            ]
                          : facultyOptions
                      }
                      disabled={isLoadingFaculties}
                      placeholder={t(
                        "management_user_page.student.choose_faculty",
                      )}
                      className="w-[440px]"
                    />
                  )}
                />
              }
            />

            <InputGroup
              label={t("management_user_page.student.choose_major")}
              icon={MajorIcon}
              height="h-14"
              error={errors.major?.message}
              children={
                <Controller
                  name="major"
                  control={control}
                  rules={{}}
                  render={({ field: { onChange, value } }) => (
                    <UniSelect
                      value={value}
                      onChange={onChange}
                      options={
                        isLoadingMajors
                          ? [
                              {
                                label: t("common.loading"),
                                value: "",
                                disabled: true,
                              },
                            ]
                          : majorOptions
                      }
                      disabled={isLoadingMajors}
                      placeholder={t(
                        "management_user_page.student.choose_major",
                      )}
                      className="w-[440px]"
                    />
                  )}
                />
              }
            />

            <InputGroup
              label={t("management_user_page.student.choose_training_program")}
              icon={NoteIcon}
              height="h-14"
              error={errors.trainingProgram?.message}
              children={
                <Controller
                  name="trainingProgram"
                  control={control}
                  rules={{}}
                  render={({ field: { onChange, value } }) => (
                    <UniSelect
                      value={value}
                      onChange={onChange}
                      options={trainingProgramOptions}
                      placeholder={t(
                        "management_user_page.student.choose_training_program",
                      )}
                      className="w-[440px]"
                    />
                  )}
                />
              }
            />

            <InputGroup
              label={t("management_user_page.student.choose_academic_year")}
              icon={CardIcon}
              height="h-14"
              error={errors.academicYear?.message}
              children={
                <Controller
                  name="academicYear"
                  control={control}
                  rules={{}}
                  render={({ field: { onChange, value } }) => (
                    <UniSelect
                      value={value}
                      onChange={onChange}
                      options={academicYearOptions}
                      placeholder={t(
                        "management_user_page.student.choose_academic_year",
                      )}
                      className="w-[440px]"
                    />
                  )}
                />
              }
            />

            <InputGroup
              label={t("management_user_page.student.choose_nominal_class")}
              icon={NoteBookIcon}
              height="h-14"
              error={errors.nominalClass?.message}
              children={
                <Controller
                  name="nominalClass"
                  control={control}
                  rules={{}}
                  render={({ field: { onChange, value } }) => (
                    <UniSelect
                      value={value}
                      onChange={onChange}
                      options={nominalClassOptions}
                      placeholder={t(
                        "management_user_page.student.choose_nominal_class",
                      )}
                      className="w-[440px]"
                    />
                  )}
                />
              }
            />

            {/* Show List Button */}
            <div className="flex justify-center pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary-600 hover:bg-primary-700 focus:ring-primary-500 flex items-center space-x-2 rounded-lg px-6 py-3 text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:opacity-50"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <span>
                  {isSubmitting
                    ? t("common.processing")
                    : t("management_user_page.student.show_list")}
                </span>
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Results Section */}
      {showResults && (
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-start">
            <UniButton variant="outline" onClick={() => setShowResults(false)}>
              <ArrowLeftIcon className="h-4 w-4" />
            </UniButton>
            <h3 className="ml-4 text-lg font-semibold text-gray-800 dark:text-gray-200">
              {t("management_user_page.student.student_list")}
            </h3>
          </div>
          <StudentTable
            students={students}
            onEdit={handleEditStudent}
            onView={handleViewStudent}
            onSelectionChange={handleSelectionChange}
            onConfirmDelete={handleConfirmDeleteStudent}
            onDeleteMultiple={handleDeleteStudents}
          />
        </div>
      )}

      {/* Single Delete Confirmation Modal */}
      <ConfirmModal
        show={showSingleDeleteConfirm}
        onClose={handleCancelSingleDelete}
        onOk={handleConfirmSingleDelete}
        state="pending"
        messages={singleDeleteConfirmMessages}
        confirmLoading={isDeleting}
      />
    </div>
  );
}
