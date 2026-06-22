import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate } from "react-router";
import { ShieldCheckIcon } from "@heroicons/react/24/outline";

// Local Imports
import SchoolsDatatable from "./schools-datatable";
import SchoolFormModal from "./segment/SchoolFormModal";
import { SchoolsApi, type School } from "@/apis/modules/schools";
import { useAuthStore } from "@/stores/authStore";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterBar } from "@/components/shared/FilterBar";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { UniButton } from "@/components/shared/UniButton";
import { Button } from "@/components/ui";
import PlusIcon from "@/assets/icons/PlusIcon";

// ----------------------------------------------------------------------

export function SuperAdminPage() {
  const { t } = useTranslation();
  const isSuperAdmin = useAuthStore((s) => s.isAccountSuperAdmin());
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);

  const {
    data: schoolsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["schools"],
    queryFn: () => SchoolsApi.fetchSchools({ pageId: 1, perPage: -1 }),
    enabled: isSuperAdmin,
  });

  const schools = useMemo<School[]>(
    () => schoolsResponse?.data?.schools || [],
    [schoolsResponse],
  );

  const filteredSchools = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return schools;
    return schools.filter(
      (s) =>
        s.name?.toLowerCase().includes(term) ||
        s.code?.toLowerCase().includes(term),
    );
  }, [schools, searchTerm]);

  // Guard: chỉ super_admin được vào.
  if (!isSuperAdmin) {
    return <Navigate to="/dashboards/home" replace />;
  }

  const handleAdd = () => {
    setSelectedSchool(null);
    setOpenModal(true);
  };

  const handleEdit = (school: School) => {
    setSelectedSchool(school);
    setOpenModal(true);
  };

  const handleDelete = async (school: School): Promise<boolean> => {
    try {
      await SchoolsApi.deleteSchool(school.id);
      await queryClient.invalidateQueries({ queryKey: ["schools"] });
      return true;
    } catch {
      return false;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p>{t("super_admin_page.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("super_admin_page.error.load_failed")}
          </p>
          <Button color="info" onClick={() => refetch()}>
            {t("super_admin_page.buttons.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50">
      <div className="dark:text-dark-100 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          icon={ShieldCheckIcon}
          title={t("super_admin_page.title")}
          subtitle={t("super_admin_page.subtitle", {
            count: filteredSchools.length,
          })}
        />

        <div className="flex w-full flex-col gap-5">
          <FilterBar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder={t("super_admin_page.search_placeholder")}
          />

          <SchoolsDatatable
            schoolsData={filteredSchools}
            toolbar={
              <TableToolbar
                meta={t("super_admin_page.count", {
                  count: filteredSchools.length,
                })}
                actions={
                  <UniButton
                    variant="orange"
                    icon={<PlusIcon className="size-4" />}
                    onClick={handleAdd}
                  >
                    {t("super_admin_page.buttons.add_new")}
                  </UniButton>
                }
              />
            }
            onEditSchool={handleEdit}
            onDeleteSchool={handleDelete}
          />
        </div>

        <SchoolFormModal
          open={openModal}
          onClose={() => setOpenModal(false)}
          school={selectedSchool}
        />
      </div>
    </div>
  );
}

export default SuperAdminPage;
