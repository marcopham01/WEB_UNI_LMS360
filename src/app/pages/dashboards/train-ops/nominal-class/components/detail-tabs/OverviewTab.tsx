import React from "react";
import { useTranslation } from "react-i18next";
import { NominalClassType } from "../../type";

import ComputerIcon from "@/assets/train-ops-icons/detail-class.png";

interface OverviewTabProps {
  nominalClass: NominalClassType;
}

const EDUCATION_SYSTEM_MAP: Record<string, string> = {
  chinh_quy: "Chính quy",
  lien_thong: "Liên thông",
  vua_hoc_vua_lam: "Vừa học vừa làm",
  tu_xa: "Từ xa",
  lien_ket_quoc_te: "Liên kết quốc tế",
};

const LEVEL_MAP: Record<string, string> = {
  trung_cap: "Trung cấp",
  cao_dang: "Cao đẳng",
  dai_hoc: "Đại học",
  thac_si: "Thạc sĩ",
  tien_si: "Tiến sĩ",
};

const DEGREE_TYPE_MAP: Record<string, string> = {
  trung_cap: "Trung cấp",
  cao_dang: "Cao đẳng",
  cu_nhan: "Cử nhân",
  ky_su: "Kỹ sư",
  thac_si: "Thạc sĩ",
  tien_si: "Tiến sĩ",
};

const PROGRAM_TYPE_MAP: Record<string, string> = {
  dai_tra: "Đại trà",
  chat_luong_cao: "Chất lượng cao",
  quoc_te: "Quốc tế",
};

const DELIVERY_TYPE_MAP: Record<string, string> = {
  tap_trung: "Tập trung",
  truc_tuyen: "Trực tuyến",
  ket_hop: "Kết hợp",
  tu_xa: "Từ xa",
};

const translateEnum = (
  map: Record<string, string>,
  value: string | undefined | null,
): string => {
  if (!value) return "-";
  return map[value] || value;
};

const OverviewTab: React.FC<OverviewTabProps> = ({ nominalClass }) => {
  const { t } = useTranslation();
  const nc = nominalClass as any;

  const renderField = (label: string, value: string | number | undefined | null) => {
    const display = value !== undefined && value !== null && value !== "" ? String(value) : "-";
    return (
      <p className="flex gap-2">
        <span className="text-sm">{label}:</span>
        <span className="font-bold">{display}</span>
      </p>
    );
  };

  return (
    <div className="p-8">
      {/* title */}
      <div className="flex gap-4">
        <div>
          <img src={ComputerIcon} alt="Computer Icon" className="size-18" />
        </div>
        <div className="flex flex-col justify-center">
          <h3 className="text-2xl font-bold">{nc.title}</h3>
          <span
            className={`text-sm ${nc.status === "active" ? "text-green-500" : "text-red-500"}`}
          >
            {nc.status === "active" ? t("common.active") : t("common.inactive")}
          </span>
        </div>
      </div>

      {/* info grid */}
      <div className="m-8 grid grid-cols-3 gap-4">
        {renderField(
          t("train_ops.nominal_class.detail.tabs.program_name"),
          nc.program_name,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.homeroom_teacher"),
          nc.homeroom_lecturer_name || nc.homeroom_lecturer,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.class_size"),
          nc.student_count ?? nc.enrollment,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.major"),
          nc.major_name,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.faculty"),
          nc.faculty_name,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.program_type"),
          translateEnum(PROGRAM_TYPE_MAP, nc.program_type),
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.admission_year"),
          nc.academic_year_name || nc.academic_year_text,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.academic_year"),
          nc.academic_year_text || nc.academic_year,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.course_name"),
          nc.title,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.current_school_year"),
          nc.academic_year_text,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.training_year_coefficient"),
          nc.duration_years || nc.training_years,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.training_system"),
          translateEnum(EDUCATION_SYSTEM_MAP, nc.education_system || nc.training_system),
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.training_level"),
          translateEnum(LEVEL_MAP, nc.level || nc.training_level),
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.degree"),
          translateEnum(DEGREE_TYPE_MAP, nc.degree_type || nc.degree),
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.training_method"),
          translateEnum(DELIVERY_TYPE_MAP, nc.delivery_type || nc.training_method),
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.note"),
          nc.description,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.created_at"),
          nc.created_at
            ? new Date(nc.created_at).toLocaleDateString("vi-VN")
            : undefined,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.updated_at"),
          nc.updated_at
            ? new Date(nc.updated_at).toLocaleDateString("vi-VN")
            : undefined,
        )}
        {renderField(
          t("train_ops.nominal_class.detail.tabs.updated_by"),
          nc.updated_by_username || nc.updated_by,
        )}
      </div>
    </div>
  );
};

export default OverviewTab;
