import QRComponent from "@/app/layouts/Sideblock/footer/components/QRComponent";
import React from "react";
export type FooterItemType = "link" | "action" | "component";

export interface BaseFooterItem {
  title?: string;
  titleKey?: string;
  titleComponent?: () => React.ReactNode;
  titleBreakPoints?: string[]; // For multiline titles with specific break points
  type: FooterItemType;
  icon?: string;
}

export interface LinkFooterItem extends BaseFooterItem {
  type: "link";
  link: string;
}

export interface ActionFooterItem extends BaseFooterItem {
  type: "action";
  onClick: () => void;
}

export interface ComponentFooterItem extends BaseFooterItem {
  type: "component";
  component: () => React.ReactNode;
}

export type FooterItem =
  | LinkFooterItem
  | ActionFooterItem
  | ComponentFooterItem;

export interface FooterSection {
  title: string;
  titleKey?: string;
  titleComponent?: () => React.ReactNode;
  titleBreakPoints?: string[]; // For multiline section titles
  items?: FooterItem[];
  icon?: string;
}

export const featureDataFooter: FooterSection[] = [
  {
    title: "ỨNG DỤNG TRÍ TUỆ NHÂN TẠO (AI)",
    titleKey: "footer.sections.ai.title",
    items: [
      {
        title: "Điểm danh thông minh, nhận diện gương mặt bằng AI",
        titleKey: "footer.items.ai_attendance",
        titleBreakPoints: [
          "Điểm danh thông minh,",
          "nhận diện gương mặt bằng AI",
        ],
        type: "action",
        onClick: () => {
          if (typeof window !== "undefined") {
            const event = new CustomEvent("openAttendanceVideoModal");
            window.dispatchEvent(event);
          }
        },
        icon: "/icons/AI.svg",
      },
      {
        title: "Xây dựng học liệu số bằng AI (BK360 AI)",
        titleKey: "footer.items.ai_learning_materials",
        type: "link",
        link: "https://lms360.vn/danh-sach-khoa-hoc",
        icon: "/icons/doc-AI.svg",
      },
      {
        title: "Trợ lý ảo Chat360 AI",
        titleKey: "footer.items.chat360_ai",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/message-bot.svg",
      },
    ],
  },
  {
    title: "CHUYỂN ĐỔI SỐ TRONG DẠY, HỌC VÀ KIỂM TRA ĐÁNH GIÁ",
    titleKey: "footer.sections.digital_transformation.title",
    titleBreakPoints: ["CHUYỂN ĐỔI SỐ TRONG DẠY, HỌC", "VÀ KIỂM TRA ĐÁNH GIÁ"],
    items: [
      {
        title: "Hệ thống Quản lý học tập trực tuyến LMS360 e-Learning",
        titleKey: "footer.items.lms360_elearning",
        titleBreakPoints: [
          "Hệ thống Quản lý học tập trực tuyến",
          "LMS360 e-Learning",
        ],
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Online Payment with a Credit Card.svg",
      },
      {
        title: "Hệ thống quản lý và soạn giảng nội dung tương tác (LCMS)",
        titleKey: "footer.items.lcms_system",
        titleBreakPoints: [
          "Hệ thống quản lý và soạn giảng",
          "nội dung tương tác (LCMS)",
        ],
        type: "link",
        link: "https://lms360.vn/tao-noi-dung-h5p",
        icon: "/icons/lcms.svg",
      },
      {
        title: "Hệ thống kiểm tra đánh giá trực tuyến TEST360",
        titleKey: "footer.items.test360_system",
        type: "link",
        link: "https://thi.lms360.edu.vn/",
        icon: "/icons/Video Conference.svg",
      },
      {
        title: "Quản lý ngân hàng đề thi",
        titleKey: "footer.items.exam_bank_management",
        type: "link",
        link: "https://lms360.vn/danh-sach-khoa-hoc-bkt",
        icon: "/icons/Teaching.svg",
      },
      {
        title: "Hệ thống khảo sát năng lực ngoại ngữ (nghe-nói-đọc-viết)",
        titleKey: "footer.items.language_assessment",
        titleBreakPoints: [
          "Hệ thống khảo sát năng lực ngoại ngữ",
          "(nghe-nói-đọc-viết)",
        ],
        type: "link",
        link: "https://spartaedu.com/register?a=Bachkhoatechnology",
        icon: "/icons/Online Support.svg",
      },
      {
        title: "Thi thử IELTS",
        titleKey: "footer.items.ielts_practice",
        type: "link",
        link: "https://ielts.lms360.edu.vn/",
        icon: "/icons/ielts.svg",
      },
    ],
  },
  {
    title: "TÀI NGUYÊN SỐ",
    titleKey: "footer.sections.digital_resources.title",
    items: [
      {
        title: "Ngân hàng học liệu số chia sẻ dùng chung",
        titleKey: "footer.items.shared_digital_materials",
        type: "link",
        link: "https://lms360.vn/danh-sach-khoa-hoc-bkt",
        icon: "/icons/Machine Learning.svg",
      },
      {
        title: "Học liệu số bản quyền theo CT GDPT 2018",
        titleKey: "footer.items.copyright_materials_2018",
        type: "link",
        link: "https://lms360.vn/danh-sach-khoa-hoc-nxb",
        icon: "/icons/Course Assign.svg",
      },
      {
        title: "Học liệu số tập huấn chuyên môn hè",
        titleKey: "footer.items.summer_training_materials",
        type: "link",
        link: "https://lms360.vn/summer-training",
        icon: "/icons/Tuition.svg",
      },
      {
        title: "Ngân hàng học liệu số cấp trường",
        titleKey: "footer.items.school_level_materials",
        type: "link",
        link: "https://lms360.vn/kho-hoc-lieu-cua-truong",
        icon: "/icons/Online Group Studying.svg",
      },
      {
        title: "Ngân hàng học liệu số xây dựng bằng AI ",
        titleKey: "footer.items.ai_built_materials",
        type: "link",
        link: "https://lms360.vn/hoc-lieu-so-ai-mau",
        icon: "/icons/Learning.svg",
      },
      {
        title: "Phòng thí nghiệm mô phỏng",
        titleKey: "footer.items.virtual_lab",
        type: "link",
        link: "https://lms360.vn/phong-thi-nghiem-ao",
        icon: "/icons/Experiment.svg",
      },
    ],
  },
  {
    title: "DỊCH VỤ  KHÁC",
    titleKey: "footer.sections.other_services.title",
    items: [
      {
        title: "Đào tạo chuyển đổi phương pháp giảng dạy",
        titleKey: "footer.items.teaching_method_training",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Training.svg",
      },
      {
        title: "Đào tạo ứng dụng AI trong dạy và học ",
        titleKey: "footer.items.ai_teaching_training",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Training.svg",
      },
      {
        title: "Đào tạo tổ chức kiểm tra đánh giá trực tuyến ",
        titleKey: "footer.items.online_assessment_training",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Training.svg",
      },
      {
        title: "Đào tạo kỹ năng số, công dân số ",
        titleKey: "footer.items.digital_skills_training",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Training.svg",
      },
      {
        title: "Đào tạo thiết kế bài giảng e-Learning ",
        titleKey: "footer.items.elearning_design_training",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Training.svg",
      },
      {
        title: "Đào tạo về tiêu chuẩn, tiêu chí học liệu số e -Learning",
        titleKey: "footer.items.elearning_standards_training",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Training.svg",
      },
      {
        title: "Đào tạo tiêu chuẩn, xây dựng & vận hành trường học số",
        titleKey: "footer.items.digital_school_standards_training",
        titleBreakPoints: [
          "Đào tạo tiêu chuẩn, xây dựng & vận hành",
          "trường học số",
        ],
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Training.svg",
      },
      {
        title: "Thiết bị số ",
        titleKey: "footer.items.digital_devices",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Windows8 Tablet.svg",
      },
      {
        title: "Trường học thông minh ",
        titleKey: "footer.items.smart_school",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Smart Home Connection.svg",
      },
      {
        title: "Dịch vụ lưu trữ đám mây (Cloud)",
        titleKey: "footer.items.cloud_storage",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Cloud.svg",
      },
      {
        title: "STEM, STEAM, ROBOTIC",
        titleKey: "footer.items.stem_steam_robotic",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/School.svg",
      },
      {
        title: "Phần mềm diệt virus bản quyền ",
        titleKey: "footer.items.antivirus_software",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/TotalAV.svg",
      },
      {
        title: "Dịch vụ bảo dưỡng, bảo trì thiết bị, cơ sở vật chất",
        titleKey: "footer.items.maintenance_service",
        type: "link",
        link: "https://lms360.vn/",
        icon: "/icons/Maintenance.svg",
      },
    ],
  },
  {
    title: "CHUYỂN ĐỔI SỐ TRONG QUẢN LÝ, VẬN HÀNH",
    titleKey: "footer.sections.management_operations.title",
    items: [
      {
        title: "Hệ thống quản lý trường học SMS360",
        titleKey: "footer.items.sms360_system",
        type: "link",
        link: "https://qlth.lms360.vn/",
        icon: "/icons/Graduation Cap.svg",
      },
      {
        title: "Phần mềm sắp xếp thời khóa biểu ",
        titleKey: "footer.items.timetable_software",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/lich-giang-day/thoi-khoa-bieu?",
        icon: "/icons/Timetable.svg",
      },
      {
        title: "Sổ liên lạc điện tử",
        titleKey: "footer.items.electronic_contact_book",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/slldt/",
        icon: "/icons/Switch Users.svg",
      },
      {
        title: "Báo cáo chuyên cần, xin phép, duyệt phép trực tuyến ",
        titleKey: "footer.items.attendance_leave_reports",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/thong-ke/chuyen-can-hoc-sinh?",
        icon: "/icons/Edit Pie Chart Report.svg",
      },
      {
        title: "Điểm danh thông minh trên ứng dụng di động ",
        titleKey: "footer.items.mobile_smart_attendance",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/diem-danh-thong-minh/",
        icon: "/icons/Contact.svg",
      },
      {
        title: "Phần mềm điểm danh giáo viên ",
        titleKey: "footer.items.teacher_attendance_software",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/lich-giang-day/lich-danh-diem-danh/",
        icon: "/icons/Admin Settings Male.svg",
      },
      {
        title: "Học bạ số với công nghệ Blockchain ",
        titleKey: "footer.items.blockchain_transcript",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/ho-so-luu-tru/hoc-ba-so?",
        icon: "/icons/Blockchain New Logo.svg",
      },
      {
        title: "Ứng dụng truyền thông nội bộ ",
        titleKey: "footer.items.internal_communication_app",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/announcement?",
        icon: "/icons/Request Service.svg",
      },
      {
        title: "Chữ ký số ",
        titleKey: "footer.items.digital_signature",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/management/ky-dien-tu/",
        icon: "/icons/Digital Signature.svg",
      },
      {
        title: "Y tế học đường ",
        titleKey: "footer.items.school_health",
        type: "link",
        link: "https://qlth.lms360.vn/school-admin/y-te-hoc-duong/",
        icon: "/icons/Apple Health.svg",
      },
      {
        title: "Thi đua khen thưởng ",
        titleKey: "footer.items.competition_awards",
        type: "link",
        link: "https://thiduakhenthuong.hcm.edu.vn/",
        icon: "/icons/Simulation.svg",
      },
      {
        title: "Hệ thống đánh giá và tự đánh giá",
        titleKey: "footer.items.evaluation_self_evaluation",
        type: "link",
        link: "https://thiduakhenthuong.hcm.edu.vn/",
        icon: "/icons/SEO Inspection.svg",
      },
      {
        title: "Phần mềm kiểm định chất lượng giáo dục",
        titleKey: "footer.items.education_quality_accreditation",
        type: "link",
        link: "https://kiemdinh.lms360.edu.vn/",
        icon: "/icons/Security Inspection.svg",
      },
    ],
  },
  {
    title: "BACH KHOA TECH GROUP",
    titleKey: "footer.sections.bachkhoa_tech.title",
    items: [
      {
        title: "Giới thiệu",
        titleKey: "footer.items.about",
        type: "link",
        link: "https://bachkhoa.tech/about",
      },
      {
        title: "Tầm nhìn - Sứ mệnh",
        titleKey: "footer.items.vision_mission",
        type: "link",
        link: "https://bachkhoa.tech/about",
      },
      {
        title: "Khách hàng tiêu biểu",
        titleKey: "footer.items.featured_clients",
        type: "link",
        link: "https://bachkhoa.tech/products",
      },
      {
        title: "Tin tức",
        titleKey: "footer.items.news",
        type: "link",
        link: "https://bachkhoa.tech/news",
      },
      {
        title: "Tuyển dụng",
        titleKey: "footer.items.careers",
        type: "link",
        link: "/tuyen-dung",
      },
      {
        title: "Phân phối sản phẩm",
        titleKey: "footer.items.product_distribution",
        type: "link",
        link: "#",
      },
      {
        title: "Liên hệ hỗ trợ",
        titleKey: "footer.items.contact_support",
        type: "link",
        link: "#",
      },
      {
        title: "Chính sách bảo mật",
        titleKey: "footer.items.privacy_policy",
        type: "link",
        link: "https://lms360.vn/chinh-sach-bao-mat",
      },
      {
        title: "Điều khoản sử dụng",
        titleKey: "footer.items.terms_of_use",
        type: "link",
        link: "https://lms360.vn/dieu-khoan-su-dung",
      },
      {
        type: "component",
        component: QRComponent,
      },
    ],
  },
];
