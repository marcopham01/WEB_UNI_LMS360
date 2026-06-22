import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import BookIcon from "@/assets/icons/BookIcon";
import { DepartmentsApi } from "@/apis/modules/departments";
import { Department } from "@/stores/redux/modules/departments";
import { useLecture } from "@/hooks/useLecturers";
import { EntityBackHeader } from "@/components/shared/entity/EntityBackHeader";
import { TabsContainer } from "@/components/shared/entity/TabsContainer";
import { InfoRow } from "@/components/shared/entity/InfoRow";
import { StatusBadge } from "@/components/shared/entity/StatusBadge";
import { SectionCard } from "@/components/shared/entity/SectionCard";
import { LecturerNameById } from "@/components/shared/entity/LecturerNameById";

export default function DepartmentDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();

  const {
    data: department,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["department", id],
    queryFn: () => {
      if (!id) throw new Error("Department ID is required");
      return DepartmentsApi.fetchDepartmentById(id);
    },
    enabled: !!id,
    retry: 2,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Fetch head lecturer detail using dedicated hook, keep hooks order stable
  const headId = department?.data?.department?.department_user_id;
  useLecture(headId, { enabled: !!headId });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p>{t("departments_page.loading_data")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("departments_page.error.load_failed")}
          </p>
          <Button color="info" onClick={() => refetch()}>
            {t("departments_page.buttons.retry")}
          </Button>
        </div>
      </div>
    );
  }

  const dept = department?.data?.department || ({} as Department);

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <EntityBackHeader
        title={dept.title || t("departments_page.detail.title")}
        icon={BookIcon}
        backText={t("departments_page.detail.back_to_list")}
      />

      <TabsContainer
        tabs={[
          {
            id: 0,
            title: t("departments_page.tabs.overview"),
            content: (
              <SectionCard>
                <div className="mb-8 flex items-center justify-center">
                  <div className="ml-4">
                    <h2 className="text-primary-600 dark:text-primary-400 text-2xl font-semibold">
                      {dept.title}
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-12 gap-y-6">
                  <div className="space-y-6">
                    <InfoRow
                      label={t("departments_page.columns.code")}
                      value={dept.code || t("departments_page.no_data")}
                    />
                    <InfoRow
                      label={t("departments_page.columns.status")}
                      value={
                        <StatusBadge
                          isActive={dept.is_active}
                          activeText={t("departments_page.status.active")}
                          inactiveText={t("departments_page.status.inactive")}
                        />
                      }
                    />
                    <InfoRow
                      label={t("departments_page.columns.faculty")}
                      value={String(dept.faculty_id || "")}
                    />
                  </div>

                  <div className="space-y-6">
                    <InfoRow
                      label={t("departments_page.columns.head")}
                      value={
                        <LecturerNameById
                          id={dept.department_user_id}
                          loadingText={t("departments_page.loading_data")}
                          retryText={t("departments_page.retry")}
                          noDataText={t("departments_page.no_data")}
                        />
                      }
                    />
                    <InfoRow
                      label={t("departments_page.columns.created_at")}
                      value={
                        dept.created_at
                          ? new Date(dept.created_at).toLocaleDateString(
                              "vi-VN",
                            )
                          : t("departments_page.no_data")
                      }
                    />
                    <InfoRow
                      label={t("departments_page.columns.updated_at")}
                      value={
                        dept.updated_at
                          ? new Date(dept.updated_at).toLocaleDateString(
                              "vi-VN",
                            )
                          : t("departments_page.no_data")
                      }
                    />
                  </div>
                </div>

                <div className="mt-8 space-y-6">
                  <div className="dark:border-dark-600 border-b border-gray-100 pb-3">
                    <span className="dark:text-dark-300 text-sm text-gray-600">
                      {t("departments_page.columns.note")}
                    </span>
                    <div className="dark:text-dark-100 mt-2 text-sm text-gray-900">
                      {dept.note || t("departments_page.no_data")}
                    </div>
                  </div>
                </div>
              </SectionCard>
            ),
          },
          {
            id: 1,
            title: t("departments_page.tabs.subjects"),
            content: (
              <div className="dark:text-dark-100 p-4">
                {t("departments_page.tabs.subjects_content")}
              </div>
            ),
          },
          {
            id: 2,
            title: t("departments_page.tabs.lecturers"),
            content: (
              <div className="dark:text-dark-100 p-4">
                {t("departments_page.tabs.lecturers_content")}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
