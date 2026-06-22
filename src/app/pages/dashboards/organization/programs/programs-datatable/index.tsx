import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { TrainingProgram } from "./programTypes";
import { createProgramColumns } from "./columns";
import { DataTable } from "@/components/shared/table/DataTable";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

interface ProgramsDatatableProps {
  programsData: TrainingProgram[];
  toolbar?: ReactNode;
  onEditProgram?: (program: TrainingProgram) => void;
  onDeleteProgram?: (program: TrainingProgram) => Promise<boolean>;
  onDeletePrograms?: (programs: TrainingProgram[]) => Promise<boolean>;
}

export default function ProgramsDatatable({
  programsData,
  toolbar,
  onEditProgram,
  onDeleteProgram,
  onDeletePrograms,
}: ProgramsDatatableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const data = useMemo(() => programsData || [], [programsData]);
  const columns = useMemo(() => createProgramColumns(t), [t]);

  const deleteMessages: ConfirmMessages = {
    pending: {
      title: t("programs_page.selected_rows.confirm.title"),
      description: t("programs_page.selected_rows.confirm.message"),
      actionText: t("programs_page.selected_rows.confirm.confirm"),
    },
    success: {
      title: t("programs_page.selected_rows.confirm.success_title"),
      description: "",
      actionText: t("programs_page.selected_rows.confirm.confirm"),
    },
    error: {
      title: t("programs_page.selected_rows.confirm.error_title"),
      description: "",
      actionText: t("programs_page.selected_rows.confirm.confirm"),
    },
    cancelText: t("programs_page.selected_rows.confirm.cancel"),
  };

  return (
    <DataTable
      data={data}
      columns={columns}
      toolbar={toolbar}
      meta={{
        editRow: (row) => onEditProgram?.(row.original),
        viewRow: (row) => {
          const idNum = Number(row.original.id);
          if (!Number.isInteger(idNum) || idNum <= 0) return;
          navigate(`/organization/programs/${idNum}`);
        },
        deleteRow: (row) => onDeleteProgram?.(row.original),
        deleteRows: (rows) =>
          onDeletePrograms?.(rows.map((r) => r.original)),
      }}
      onDeleteMultiple={(rows) => onDeletePrograms?.(rows)}
      deleteMessages={deleteMessages}
      emptyText={t("programs_page.empty.no_data")}
    />
  );
}
