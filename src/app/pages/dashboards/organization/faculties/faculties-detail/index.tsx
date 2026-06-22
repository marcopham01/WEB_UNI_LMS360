import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { FacultiesApi } from "@/apis";
import DepartmentIcon from "@/assets/icons/DepartmentIcon";
import { useAppSelector } from "@/stores/redux";
import { useLecturers } from "@/hooks/useLecturers";
import { EntityBackHeader } from "@/components/shared/entity/EntityBackHeader";
import { TabsContainer } from "@/components/shared/entity/TabsContainer";

export default function FacultiesDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const courseId = useAppSelector(
    (state) => state.common.course.selectedCourseId,
  );

  const {
    data: lecturers,
    isLoading: isLoadingLecturers,
    error: lecturersError,
    refetch: refetchLecturers,
  } = useLecturers({ courseId: courseId?.toString() || "" });

  const lecturersData = lecturers?.data.lecturers || [];

  const {
    data: faculty,
    isLoading,
    error,
    isError,
  } = useQuery({
    queryKey: ["faculty", id],
    queryFn: () => {
      if (!id) throw new Error("Faculty ID is required");

      const numericId = Number(id);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        throw new Error("Invalid faculty ID");
      }

      return FacultiesApi.fetchFacultyById(numericId);
    },
    enabled: !!id,
    retry: 2,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const tabs = [
    {
      id: 1,
      title: t("faculty_detail.tabs.overview"),
      content: (
        <FacultyOverviewTab
          facultyData={faculty?.data?.faculty}
          lecturersData={lecturersData}
          isLoadingLecturers={isLoadingLecturers}
          lecturersError={lecturersError}
          refetchLecturers={refetchLecturers}
        />
      ),
    },
    {
      id: 2,
      title: t("faculty_detail.tabs.majors"),
      content: (
        <div className="dark:text-dark-100 p-4">
          {t("faculty_detail.tabs.majors_content")}
        </div>
      ),
    },
    {
      id: 3,
      title: t("faculty_detail.tabs.programs"),
      content: (
        <div className="dark:text-dark-100 p-4">
          {t("faculty_detail.tabs.programs_content")}
        </div>
      ),
    },
    {
      id: 4,
      title: t("faculty_detail.tabs.departments"),
      content: (
        <div className="dark:text-dark-100 p-4">
          {t("faculty_detail.tabs.departments_content")}
        </div>
      ),
    },
    {
      id: 5,
      title: t("faculty_detail.tabs.subjects"),
      content: (
        <div className="dark:text-dark-100 p-4">
          {t("faculty_detail.tabs.subjects_content")}
        </div>
      ),
    },
    {
      id: 6,
      title: t("faculty_detail.tabs.lecturers"),
      content: (
        <FacultyLecturersTab
          lecturersData={lecturersData}
          isLoadingLecturers={isLoadingLecturers}
          lecturersError={lecturersError}
          refetchLecturers={refetchLecturers}
        />
      ),
    },
    {
      id: 7,
      title: t("faculty_detail.tabs.students"),
      content: (
        <div className="dark:text-dark-100 p-4">
          {t("faculty_detail.tabs.students_content")}
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p className="dark:text-dark-100">{t("faculty_detail.loading")}</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600 dark:text-red-400">
            {t("faculty_detail.error.label")}{" "}
            {error instanceof Error
              ? error.message
              : t("faculty_detail.error.load_failed")}
          </p>
          <Button color="info" onClick={() => window.location.reload()}>
            {t("faculty_detail.retry")}
          </Button>
        </div>
      </div>
    );
  }

  if (!faculty?.data?.faculty) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="dark:text-dark-100">{t("faculty_detail.not_found")}</p>
      </div>
    );
  }

  const facultyData = faculty.data.faculty;

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <EntityBackHeader
        title={facultyData.title}
        icon={DepartmentIcon}
        backText={t("faculty_detail.back_to_list")}
      />

      <TabsContainer tabs={tabs} />
    </div>
  );
}

const FacultyOverviewTab = ({
  facultyData,
  lecturersData,
  isLoadingLecturers,
  lecturersError,
  refetchLecturers,
}: {
  facultyData: any;
  lecturersData: any;
  isLoadingLecturers: boolean;
  lecturersError: any;
  refetchLecturers: () => void;
}) => {
  const { t } = useTranslation();

  if (!facultyData)
    return (
      <div className="dark:text-dark-100">
        {t("faculty_detail.loading_data")}
      </div>
    );

  const getDeanInfo = () => {
    if (isLoadingLecturers) {
      return (
        <div className="flex items-center">
          <div className="border-primary-600 h-4 w-4 animate-spin rounded-full border-b-2"></div>
          <span className="dark:text-dark-400 ml-2 text-sm text-gray-500">
            {t("faculty_detail.overview.loading_dean")}
          </span>
        </div>
      );
    }

    if (lecturersError) {
      return (
        <div className="flex items-center">
          <span className="text-sm text-red-600 dark:text-red-400">
            {t("faculty_detail.overview.error_loading_dean")}
          </span>
          <button
            onClick={refetchLecturers}
            className="text-primary-600 hover:text-primary-700 dark:text-primary-400 ml-2 text-xs"
          >
            {t("faculty_detail.retry")}
          </button>
        </div>
      );
    }

    const dean = lecturersData.find(
      (lecturer: any) => lecturer.id === facultyData.dean_user_id,
    );

    return (
      <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
        {dean?.user_fullname || t("faculty_detail.overview.no_data")}
      </span>
    );
  };

  return (
    <div className="dark:bg-dark-800 rounded-lg bg-white p-8 shadow-sm">
      {/* Header with icon and faculty name */}
      <div className="mb-8 flex items-center justify-center">
        <div className="ml-4">
          <h2 className="text-primary-600 dark:text-primary-400 text-2xl font-semibold">
            {facultyData.title}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-12 gap-y-6">
        <div className="space-y-6">
          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.faculty_code")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {facultyData.code}
            </span>
          </div>

          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.status")}
            </span>
            <span
              className={`text-sm font-medium ${facultyData.is_active ? "text-green-600 dark:text-green-400" : "text-primary-500 dark:text-primary-400"}`}
            >
              {facultyData.is_active
                ? t("faculty_detail.overview.status_active")
                : t("faculty_detail.overview.status_inactive")}
            </span>
          </div>

          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.dean")}
            </span>
            {getDeanInfo()}
          </div>
        </div>

        <div className="space-y-6">
          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.established_date")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {facultyData.established_date
                ? new Date(facultyData.established_date).toLocaleDateString(
                    "vi-VN",
                  )
                : t("faculty_detail.overview.no_info")}
            </span>
          </div>

          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.phone")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {facultyData.phone || t("faculty_detail.overview.no_info")}
            </span>
          </div>

          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.email")}
            </span>
            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {facultyData.email || t("faculty_detail.overview.no_info")}
            </span>
          </div>

          {/* <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.office_location")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {facultyData.office_location ||
                t("faculty_detail.overview.no_info")}
            </span>
          </div> */}

          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.major_related")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {facultyData.major_related ||
                t("faculty_detail.overview.no_info")}
            </span>
          </div>
          
          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.subject_related")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {facultyData.subject_related ||
                t("faculty_detail.overview.no_info")}
            </span>
          </div>

          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.created_date")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {new Date(facultyData.created_at).toLocaleDateString("vi-VN")}
            </span>
          </div>

          <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
            <span className="dark:text-dark-300 text-sm text-gray-600">
              {t("faculty_detail.overview.updated_date")}
            </span>
            <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
              {new Date(facultyData.updated_at).toLocaleDateString("vi-VN")}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <div className="dark:border-dark-600 border-b border-gray-100 pb-3">
          <span className="dark:text-dark-300 text-sm text-gray-600">
            {t("faculty_detail.overview.note")}
          </span>
          <div className="dark:text-dark-100 mt-2 text-sm text-gray-900">
            {facultyData.note || t("faculty_detail.overview.no_info")}
          </div>
        </div>
      </div>

      {/* Faculty description */}
      <div className="dark:border-dark-600 mt-8 border-t border-gray-200 pt-8">
        <h3 className="dark:text-dark-100 mb-4 text-base font-medium text-gray-900">
          {t("faculty_detail.overview.introduction")}
        </h3>
        <p className="dark:text-dark-300 text-sm leading-relaxed text-gray-700">
          {facultyData.description ||
            t("faculty_detail.overview.no_description")}
        </p>
      </div>
    </div>
  );
};

// Component mới để hiển thị danh sách lecturers với loading state
const FacultyLecturersTab = ({
  lecturersData,
  isLoadingLecturers,
  lecturersError,
  refetchLecturers,
}: {
  lecturersData: any[];
  isLoadingLecturers: boolean;
  lecturersError: any;
  refetchLecturers: () => void;
}) => {
  const { t } = useTranslation();

  if (isLoadingLecturers) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="border-primary-600 mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
          <p className="dark:text-dark-100">
            {t("faculty_detail.tabs.lecturers_loading")}
          </p>
        </div>
      </div>
    );
  }

  if (lecturersError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600 dark:text-red-400">
            {t("faculty_detail.tabs.lecturers_error")}
          </p>
          <button
            onClick={refetchLecturers}
            className="bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 rounded px-4 py-2 text-white"
          >
            {t("faculty_detail.retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:text-dark-100 p-4">
      {lecturersData && lecturersData.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lecturersData.map((lecturer: any) => (
            <div
              key={lecturer.id}
              className="dark:bg-dark-700 rounded-lg bg-white p-4 shadow-sm"
            >
              <h4 className="dark:text-dark-100 font-medium text-gray-900">
                {lecturer.user_fullname}
              </h4>
              <p className="dark:text-dark-300 text-sm text-gray-600">
                {lecturer.email}
              </p>
              {lecturer.phone && (
                <p className="dark:text-dark-300 text-sm text-gray-600">
                  {lecturer.phone}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="dark:text-dark-400 text-center text-gray-500">
          {t("faculty_detail.tabs.no_lecturers")}
        </p>
      )}
    </div>
  );
};
