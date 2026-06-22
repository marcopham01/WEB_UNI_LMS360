import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";

// Hooks
import { useProgramsFilters } from "./hooks/useProgramsFilters";
import { useProgramsData } from "./hooks/useProgramsData";

// Redux
import { useAppSelector } from "@/stores/redux/hooks";

// Components
import ProgramsDatatable from "./programs-datatable";
import AddProgramModal from "./segment/AddProgramModal";
import EditProgramModal from "./segment/EditProgramModal";
import FiltersSection from "./components/FiltersSection";
import ActionButtons from "./components/ActionButtons";
import EmptyState from "./components/EmptyState";

// UI shared
import { PageHeader } from "@/components/shared/PageHeader";
import { TableToolbar } from "@/components/shared/TableToolbar";

// Icons
import ProgramIcon from "@/assets/icons/ProgramIcon";

export default function ProgramsPage() {
  const { t } = useTranslation();
  const courseId = useAppSelector((s) => s.common.course.selectedCourseId);

  // Use custom hooks for filters and data management
  const {
    searchTerm,
    statusFilter,
    majorFilter,
    facultyFilter,
    programType,
    level,
    educationSystem,
    deliveryType,
    degreeType,
    academicYearId,
    majorOptions,
    facultyOptions,
    majorsData,
    handleSearchChange,
    handleStatusChange,
    handleMajorChange,
    handleFacultyChange,
    handleProgramTypeChange,
    handleLevelChange,
    handleEducationSystemChange,
    handleDeliveryTypeChange,
    handleDegreeTypeChange,
    handleAcademicYearChange,
    handleTrainingStructureChange,
    handleEducationModeChange,
    trainingStructure,
    educationMode,
  } = useProgramsFilters();

  const {
    filteredPrograms,
    isLoadingPrograms,
    programsError,
    refetchPrograms,
    addModalOpen,
    setAddModalOpen,
    editModalOpen,
    setEditModalOpen,
    selectedProgram,
    setSelectedProgram,
    handleDeleteProgram,
    handleDeletePrograms,
    handleEditProgram,
    handleAddProgramCreated,
    handleEditProgramUpdated,
  } = useProgramsData({
    searchTerm,
    statusFilter,
    majorFilter,
    facultyFilter,
    programType,
    level,
    educationSystem,
    deliveryType,
    degreeType,
    academicYearId,
    trainingStructure,
    educationMode,
    majorsData,
  });

  // Check if any filters are active (for empty state)
  const hasActiveFilters = Boolean(
    searchTerm ||
      statusFilter !== "active" ||
      majorFilter !== "all" ||
      facultyFilter !== "all" ||
      programType !== "all" ||
      level !== "" ||
      educationSystem !== "all" ||
      deliveryType !== "all" ||
      degreeType !== "all" ||
      academicYearId !== "all" ||
      trainingStructure !== "all" ||
      educationMode !== "all",
  );

  if (isLoadingPrograms) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
          <p>{t("programs_page.loading")}</p>
        </div>
      </div>
    );
  }

  if (programsError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">
            {t("programs_page.error.load_failed")}
          </p>
          <Button color="info" onClick={() => refetchPrograms()}>
            {t("programs_page.buttons.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:bg-dark-900 bg-gray-50">
      <PageHeader
        title={t("programs_page.title")}
        subtitle={
          filteredPrograms.length === 0
            ? t("programs_page.subtitle.empty_all")
            : t("programs_page.subtitle.list_summary", {
                programs: filteredPrograms.length,
              })
        }
        icon={ProgramIcon}
      />

      <div className="flex w-full flex-col gap-5">
        {/* Filters */}
        <FiltersSection
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          majorFilter={majorFilter}
          facultyFilter={facultyFilter}
          programType={programType}
          level={level}
          educationSystem={educationSystem}
          deliveryType={deliveryType}
          degreeType={degreeType}
          academicYearId={academicYearId}
          trainingStructure={trainingStructure}
          educationMode={educationMode}
          majorOptions={majorOptions}
          facultyOptions={facultyOptions}
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onMajorChange={handleMajorChange}
          onFacultyChange={handleFacultyChange}
          onProgramTypeChange={handleProgramTypeChange}
          onLevelChange={handleLevelChange}
          onEducationSystemChange={handleEducationSystemChange}
          onDeliveryTypeChange={handleDeliveryTypeChange}
          onDegreeTypeChange={handleDegreeTypeChange}
          onAcademicYearChange={handleAcademicYearChange}
          onTrainingStructureChange={handleTrainingStructureChange}
          onEducationModeChange={handleEducationModeChange}
        />

        {/* Data Table or Empty State */}
        {filteredPrograms.length === 0 ? (
          <EmptyState
            hasActiveFilters={hasActiveFilters}
            onAddNew={() => setAddModalOpen(true)}
          />
        ) : (
          <ProgramsDatatable
            programsData={filteredPrograms}
            toolbar={
              <TableToolbar
                actions={<ActionButtons onAddNew={() => setAddModalOpen(true)} />}
              />
            }
            onEditProgram={handleEditProgram}
            onDeleteProgram={handleDeleteProgram}
            onDeletePrograms={handleDeletePrograms}
          />
        )}
      </div>

      {/* Modals */}
      <AddProgramModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreated={handleAddProgramCreated}
        majorOptions={majorOptions}
        facultyOptions={facultyOptions} 
        courseId={courseId}
      />

      <EditProgramModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedProgram(null);
        }}
        program={selectedProgram}
        onUpdated={handleEditProgramUpdated}
        majorOptions={majorOptions}
        facultyOptions={facultyOptions} 
        courseId={courseId}
      />
    </div>
  );
}
