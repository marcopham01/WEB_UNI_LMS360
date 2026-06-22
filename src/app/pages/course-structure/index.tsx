import React from "react";
import { useTranslation } from "react-i18next";
import { Page } from "@/components/shared/Page";
import { Tabs, type TabItem } from "@/components/ui";

import OverviewTab from "./components/tabs/Overview";
import ContentManager from "./components/tabs/ContentManager";
import { useNavigate, useParams } from "react-router";
import { UniButton } from "@/components/shared/UniButton";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import LearningStructure from "./components/tabs/LearningStructure";

const CourseStructure = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const tabs: TabItem[] = [
    {
      id: "overview",
      title: t("course_structure.tabs.overview"),
      content: <OverviewTab />,
    },
    {
      id: "content_manager",
      title: t("course_structure.tabs.content_manager"),
      content: <ContentManager />,
    },
    {
      id: "learning_structure",
      title: t("course_structure.tabs.learning_structure"),
      content: <LearningStructure />,
    },
  ];

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <Page title="Course Structure">
      <div>
        <UniButton
          variant="ghost"
          onClick={handleBack}
          icon={<ArrowLeftIcon className="h-4 w-4" />}
          className="text-primary-600 font-bold"
        >
          {t("common.back")}
        </UniButton>
        <Tabs tabs={tabs} defaultIndex={2} />
      </div>
    </Page>
  );
};

export default CourseStructure;
