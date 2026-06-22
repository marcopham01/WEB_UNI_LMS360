import { useTranslation } from "react-i18next";
import { Page } from "@/components/shared/Page";
import { Tabs, type TabItem } from "@/components/ui";
import StudentOverview from "./components/StudentOverview";
import TitlePage from "../components/TitlePage";

import ManagementStudentIcon from "@/assets/manage-user-icons/manage-student-icon.svg";
import StudentByClass from "./components/StudentByClass";

export default function ManagementStudentPage() {
  const { t } = useTranslation();

  const tabs: TabItem[] = [
    {
      id: "overview",
      title: t("management_user_page.student.tabs.overview"),
      content: <StudentOverview />,
    },
    {
      id: "by-class",
      title: t("management_user_page.student.tabs.by_class"),
      content: <StudentByClass />,
    },
  ];

  return (
    <Page title={t("management_user_page.student.title")}>
      <div className="p-6">
        <TitlePage
          title={t("management_user_page.student.title")}
          icon={ManagementStudentIcon}
        />

        <Tabs tabs={tabs} defaultIndex={0} />
      </div>
    </Page>
  );
}
