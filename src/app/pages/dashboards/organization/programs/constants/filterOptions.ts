export const buildStatusOptions = (t: any) => [
  {
    value: "active",
    label: t("programs_page.status.active"),
    disabled: false,
  },
  {
    value: "inactive",
    label: t("programs_page.status.inactive"),
    disabled: false,
  },
];

export const buildProgramTypeOptions = (t: any) => [
  {
    value: "all",
    label: t("programs_page.filters.program_type"),
    disabled: false,
  },
  {
    value: "dai_tra",
    label: t("programs_page.add_modal.form.program_type.dai_tra"),
    disabled: false,
  },
  {
    value: "chat_luong_cao",
    label: t("programs_page.add_modal.form.program_type.chat_luong_cao"),
    disabled: false,
  },
  {
    value: "quoc_te",
    label: t("programs_page.add_modal.form.program_type.quoc_te"),
    disabled: false,
  },
];

export const buildLevelOptions = (t: any) => [
  {
    value: "",
    label: t("programs_page.filters.level"),
    disabled: false,
  },
  {
    value: "trung_cap",
    label: t("programs_page.add_modal.form.level.trung_cap"),
    disabled: false,
  },
  {
    value: "cao_dang",
    label: t("programs_page.add_modal.form.level.cao_dang"),
    disabled: false,
  },
  {
    value: "dai_hoc",
    label: t("programs_page.add_modal.form.level.dai_hoc"),
    disabled: false,
  },
  {
    value: "thac_si",
    label: t("programs_page.add_modal.form.level.thac_si"),
    disabled: false,
  },
  {
    value: "tien_si",
    label: t("programs_page.add_modal.form.level.tien_si"),
    disabled: false,
  },
];

export const buildEducationSystemOptions = (t: any) => [
  {
    value: "all",
    label: t("programs_page.filters.education_system"),
    disabled: false,
  },
  {
    value: "chinh_quy",
    label: t("programs_page.add_modal.form.education_system.chinh_quy"),
    disabled: false,
  },
  {
    value: "lien_thong",
    label: t("programs_page.add_modal.form.education_system.lien_thong"),
    disabled: false,
  },
  {
    value: "vua_hoc_vua_lam",
    label: t("programs_page.add_modal.form.education_system.vua_hoc_vua_lam"),
    disabled: false,
  },
  // {
  //   value: "tu_xa",
  //   label: t("programs_page.add_modal.form.education_system.tu_xa"),
  //   disabled: false,
  // },
  {
    value: "lien_ket_quoc_te",
    label: t("programs_page.add_modal.form.education_system.lien_ket_quoc_te"),
    disabled: false,
  },
];

export const buildDeliveryTypeOptions = (t: any) => [
  {
    value: "all",
    label: t("programs_page.filters.delivery_type"),
    disabled: false,
  },
  {
    value: "tap_trung",
    label: t("programs_page.add_modal.form.delivery_type.tap_trung"),
    disabled: false,
  },
  {
    value: "truc_tuyen",
    label: t("programs_page.add_modal.form.delivery_type.truc_tuyen"),
    disabled: false,
  },
  {
    value: "ket_hop",
    label: t("programs_page.add_modal.form.delivery_type.ket_hop"),
    disabled: false,
  },
];

export const buildDegreeTypeOptions = (t: any) => [
  {
    value: "all",
    label: t("programs_page.filters.degree_type"),
    disabled: false,
  },
  {
    value: "trung_cap",
    label: t("programs_page.add_modal.form.degree_type.trung_cap"),
    disabled: false,
  },
  {
    value: "cao_dang",
    label: t("programs_page.add_modal.form.degree_type.cao_dang"),
    disabled: false,
  },
  {
    value: "cu_nhan",
    label: t("programs_page.add_modal.form.degree_type.cu_nhan"),
    disabled: false,
  },
  {
    value: "ky_su",
    label: t("programs_page.add_modal.form.degree_type.ky_su"),
    disabled: false,
  },
  {
    value: "thac_si",
    label: t("programs_page.add_modal.form.degree_type.thac_si"),
    disabled: false,
  },
  {
    value: "tien_si",
    label: t("programs_page.add_modal.form.degree_type.tien_si"),
    disabled: false,
  },
];

export const buildAcademicYearOptions = (t: any) => [
  {
    value: "all",
    label: t("programs_page.filters.academic_year"),
    disabled: false,
  },
  {
    value: "2024",
    label: "2024-2025",
    disabled: false,
  },
  {
    value: "2023",
    label: "2023-2024",
    disabled: false,
  },
  {
    value: "2022",
    label: "2022-2023",
    disabled: false,
  },
  {
    value: "2021",
    label: "2021-2022",
    disabled: false,
  },
];

export const buildTrainingStructureOptions = (t: any) => [
  {
    value: "all",
    label: t("programs_page.filters.training_structure"),
    disabled: false,
  },
  {
    value: "module",
    label: t("programs_page.add_modal.form.training_structure.module"),
    disabled: false,
  },
  {
    value: "credit",
    label: t("programs_page.add_modal.form.training_structure.credit"),
    disabled: false,
  },
];

export const buildEducationModeOptions = (t: any) => [
  {
    value: "all",
    label: t("programs_page.filters.education_mode"),
    disabled: false,
  },
  {
    value: "2_nam",
    label: "2 năm",
    disabled: false,
  },
  {
    value: "3_nam",
    label: "3 năm",
    disabled: false,
  },
  {
    value: "4_nam",
    label: "4 năm",
    disabled: false,
  },
  {
    value: "5_nam",
    label: "5 năm",
    disabled: false,
  },
  {
    value: "6_nam",
    label: "6 năm",
    disabled: false,
  },
];
