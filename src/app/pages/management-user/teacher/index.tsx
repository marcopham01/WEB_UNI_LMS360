import { useTranslation } from "react-i18next";
import { Page } from "@/components/shared/Page";
import { Tabs, type TabItem } from "@/components/ui";
import LecturerOverview from "./components/LecturerOverview";
import LecturerByDepartment from "./components/LecturerByDepartment";
import TitlePage from "../components/TitlePage";

import ManagementTeacherIcon from "@/assets/manage-user-icons/manage-teacher-icon.svg";

export default function ManagementTeacherPage() {
  const { t } = useTranslation();

  const tabs: TabItem[] = [
    {
      id: "overview",
      title: t("management_user_page.teacher.tabs.overview"),
      content: <LecturerOverview />,
    },
    {
      id: "by-department",
      title: t("management_user_page.teacher.tabs.by_department"),
      content: <LecturerByDepartment />,
    },
  ];

  return (
    <Page title={t("management_user_page.teacher.title")}>
      <div className="p-6">
        <TitlePage
          title={t("management_user_page.teacher.title")}
          icon={ManagementTeacherIcon}
        />

        <Tabs tabs={tabs} defaultIndex={0} />
      </div>
    </Page>
  );
}
