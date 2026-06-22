import React, { useEffect, useState } from "react";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Page } from "@/components/shared/Page";
import { Card } from "@/components/ui";
import { NominalClassApi } from "@/apis/modules/nominal_class";
import { NominalClassType } from "./type";
import { BackButton } from "@/components/shared/BackButton";

import OverviewTab from "./components/detail-tabs/OverviewTab";
import StudentListTab from "./components/detail-tabs/StudentListTab";
import InstructorInChargeTab from "./components/detail-tabs/InstructorInChargeTab";
import CourseTab from "./components/detail-tabs/CourseTab";
import ScheduleTab from "./components/detail-tabs/ScheduleTab";
import TrainingProgressTab from "./components/detail-tabs/TrainingProgressTab";
import GeneralActivityTab from "./components/detail-tabs/GeneralActivityTab";
import NotificationAndInteractionTab from "./components/detail-tabs/NotificationAndInteractionTab";
import ReportAndStatisticsTab from "./components/detail-tabs/ReportAndStatisticsTab";

import nominalClassIcon from "@/assets/train-ops-icons/nominal-class-icon.svg";

const NominalClassDetail = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();

  const [nominalClass, setNominalClass] = useState<NominalClassType | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (id) {
      fetchNominalClassDetail(parseInt(id));
    }
  }, [id]);

  const fetchNominalClassDetail = async (classId: number) => {
    try {
      setLoading(true);
      setError(null);
      const response = await NominalClassApi.getDetailNominalClass(classId);
      setNominalClass(response.nominal_class as unknown as NominalClassType);
    } catch (err) {
      setError(t("train_ops.nominal_class.get_detail_failed"));
      console.error("Error fetching nominal class detail:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {t("train_ops.nominal_class.loading_detail")}
            </p>
          </div>
        </div>
      </Page>
    );
  }

  if (error || !nominalClass) {
    return (
      <Page>
        <div className="flex h-64 items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error || t("common.no_data")}
            </p>
            <BackButton className="mt-4 justify-center" />
          </div>
        </div>
      </Page>
    );
  }

  const tabs = [
    {
      id: "overview",
      title: t("train_ops.nominal_class.detail.tabs.overview"),
      content: <OverviewTab nominalClass={nominalClass} />,
    },
    {
      id: "student-list",
      title: t("train_ops.nominal_class.detail.tabs.student_list"),
      content: <StudentListTab nominalClassId={Number(id)} />,
    },
    {
      id: "instructor-in-charge",
      title: t("train_ops.nominal_class.detail.tabs.instructor_in_charge"),
      content: <InstructorInChargeTab nominalClass={nominalClass as any} />,
    },
    {
      id: "course",
      title: t("train_ops.nominal_class.detail.tabs.course"),
      content: <CourseTab nominalClassId={Number(id)} />,
    },
    {
      id: "schedule",
      title: t("train_ops.nominal_class.detail.tabs.schedule"),
      content: <ScheduleTab nominalClassId={Number(id)} />,
    },
    {
      id: "training_progress",
      title: t("train_ops.nominal_class.detail.tabs.training_progress"),
      content: <TrainingProgressTab nominalClassId={Number(id)} nominalClass={nominalClass as any} />,
    },
    {
      id: "general_activity",
      title: t("train_ops.nominal_class.detail.tabs.general_activity"),
      content: <GeneralActivityTab nominalClassId={Number(id)} />,
    },
    {
      id: "notification_and_interaction",
      title: t(
        "train_ops.nominal_class.detail.tabs.notification_and_interaction",
      ),
      content: <NotificationAndInteractionTab />,
    },
    {
      id: "report_and_statistics",
      title: t("train_ops.nominal_class.detail.tabs.report_and_statistics"),
      content: <ReportAndStatisticsTab nominalClassId={Number(id)} nominalClass={nominalClass as any} />,
    },
  ];

  const currentTab = tabs.find((tab) => tab.id === activeTab);

  return (
    <Page>
      {/* Header */}
      <BackButton className="mb-6" />
      <div className="mb-6 flex items-center space-x-3">
        <div className="flex items-center space-x-3">
          <div>
            <img
              src={nominalClassIcon}
              alt="Nominal Class Icon"
              className="bg-white"
            />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {nominalClass.title}
          </h1>
        </div>
      </div>

      {/* Custom Tabs */}
      <Card className="p-0">
        <div className="w-full">
          {/* Tabs with auto-wrap */}
          <div className="border-b-2 border-gray-200 dark:border-gray-600">
            <div className="flex flex-wrap">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`border-b-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? "border-red-500 text-red-600 dark:text-red-400"
                      : "border-transparent text-gray-700 hover:border-gray-300 hover:text-gray-900 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:text-white"
                  }`}
                >
                  {tab.title}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">{currentTab?.content}</div>
        </div>
      </Card>
    </Page>
  );
};

export default NominalClassDetail;
