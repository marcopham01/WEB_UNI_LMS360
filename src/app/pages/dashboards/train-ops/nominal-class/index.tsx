import { useCallback, useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router";
import { Page } from "@/components/shared/Page";
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";
import { useTranslation } from "react-i18next";
import { Row, PaginationState } from "@tanstack/react-table";

import FilterNominalClass, {
  FilterNominalClassType,
} from "./components/FilterNominalClass";
import ActionsGroup from "./components/ActionsGroup";
import NominalClassTable from "./components/nominal-class-table";
import AddNominalClassModal from "./components/AddNominalClassModal";
import { notiFeatureDevelop } from "@/utils/notiFeatureDevelop";
import { NominalClassType, AddNominalClassModalRef } from "./type";
import { NominalClassApi } from "@/apis/modules/nominal_class";
import { useAppSelector } from "@/stores/redux/hooks";

const NominalClass = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const addNominalClassModalRef = useRef<AddNominalClassModalRef>(null);
  const courseId = useAppSelector((s) => s.common.course.selectedCourseId);

  const [nominalClasses, setNominalClasses] = useState<NominalClassType[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState<FilterNominalClassType>({
    status: "",
    major_id: "",
    faculty_id: "",
    program_id: "",
    academic_year_id: "",
    keyword: "",
  });

  const fetchNominalClasses = useCallback(async (page = 1, perPage = pagination.pageSize) => {
    setIsLoading(true);
    try {
      const response = await NominalClassApi.getNominalClasses({
        page,
        per_page: perPage,
        status: filters.status as "active" | "inactive" | undefined,
        academic_year_id: filters.academic_year_id
          ? Number(filters.academic_year_id)
          : undefined,
        major_id: filters.major_id ? Number(filters.major_id) : undefined,
        faculty_id: filters.faculty_id ? Number(filters.faculty_id) : undefined,
        program_id: filters.program_id ? Number(filters.program_id) : undefined,
        keyword: filters.keyword || undefined,
        course_id: courseId ?? undefined,
      });

      setNominalClasses(response.items as unknown as NominalClassType[]);
      setTotal(response.meta?.pagination?.total ?? response.items?.length ?? 0);
    } finally {
      setIsLoading(false);
    }
  }, [filters, courseId, pagination.pageSize]);

  useEffect(() => {
    fetchNominalClasses(pagination.pageIndex + 1, pagination.pageSize);
  }, [filters, courseId, pagination.pageIndex, pagination.pageSize]);

  const handleFilterChange = (
    field: keyof FilterNominalClassType,
    value: string,
  ) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    // Reset to first page when filter changes
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleAddNewNominalClass = () => {
    addNominalClassModalRef.current?.show("add");
  };

  const handleAddNewNominalClassByFile = () => {
    notiFeatureDevelop();
  };

  const handleDownloadTemplate = () => {
    notiFeatureDevelop();
  };

  const handleExportExcel = () => {
    notiFeatureDevelop();
  };

  const handleExportPdf = () => {
    notiFeatureDevelop();
  };

  const handleDelete = () => {
    notiFeatureDevelop();
  };

  const handleViewRow = (row: Row<NominalClassType>) => {
    navigate(`/train-ops/nominal-class/${row.original.id}`);
  };

  const handleEditRow = (row: Row<NominalClassType>) => {
    console.log("Edit row:", row.original);
    addNominalClassModalRef.current?.show("edit", row.original);
  };

  const handleDeleteRow = async (
    item: NominalClassType,
  ): Promise<boolean> => {
    try {
      await NominalClassApi.deleteNominalClass(item.id);
      fetchNominalClasses();
      return true;
    } catch (error) {
      console.error("Error deleting row:", error);
      return false;
    }
  };

  const handleDeleteRows = async (
    rows: Row<NominalClassType>[],
  ): Promise<boolean> => {
    try {
      await Promise.all(
        rows.map((row) => NominalClassApi.deleteNominalClass(row.original.id)),
      );
      fetchNominalClasses();
      return true;
    } catch (error) {
      console.error("Error deleting rows:", error);
      return false;
    }
  };

  const handleModalSuccess = () => {
    // Refresh data after successful add/edit
    fetchNominalClasses();
  };

  return (
    <Page>
      <PageHeader
        title={t("train_ops.nominal_class.title")}
      />

      <div className="my-8">
        <FilterNominalClass
          filters={filters}
          onFilterChange={handleFilterChange}
        />
      </div>

      <div className="my-8">
        <NominalClassTable
          data={nominalClasses}
          loading={isLoading}
          total={total}
          pageCount={Math.ceil(total / pagination.pageSize) || 1}
          pagination={pagination}
          onPaginationChange={setPagination}
          toolbar={
            <TableToolbar
              title={t("train_ops.nominal_class.list_nominal_class")}
              meta={`${t("common.results")}: ${total}`}
              actions={
                <ActionsGroup
                  onAddNewNominalClass={handleAddNewNominalClass}
                  onAddNewNominalClassByFile={handleAddNewNominalClassByFile}
                  onDownloadTemplate={handleDownloadTemplate}
                  onExportExcel={handleExportExcel}
                  onExportPdf={handleExportPdf}
                  onDelete={handleDelete}
                />
              }
            />
          }
          onViewRow={handleViewRow}
          onEditRow={handleEditRow}
          onDeleteRow={handleDeleteRow}
          onDeleteRows={handleDeleteRows}
        />
      </div>

      <AddNominalClassModal
        ref={addNominalClassModalRef}
        onSuccess={handleModalSuccess}
      />
    </Page>
  );
};

export default NominalClass;
