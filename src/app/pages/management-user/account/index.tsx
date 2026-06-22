import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Page } from "@/components/shared/Page";

import TeacherIcon from "@/assets/svgs/teacher-icon.tsx";
import StudentIcon from "@/assets/svgs/student-icon.tsx";
import TitlePage from "../components/TitlePage";

import ManagementAccountIcon from "@/assets/manage-user-icons/manage-account-icon.svg";
import LecturerContent from "./components/lecturer-content";
import StudentContent from "./components/student-content";

interface CardSummaryProps {
  title: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
  Icon: React.ElementType;
}

const CardSummary = ({
  title,
  isActive,
  onClick,
  Icon,
  count,
}: CardSummaryProps) => {
  const { t } = useTranslation();
  const color = isActive ? "#ffffff" : "var(--color-primary-600)";
  const bgColor = isActive ? "var(--color-primary-600)" : "white";

  return (
    <div
      className={`flex w-[350px] cursor-pointer items-center justify-center gap-4 rounded-lg p-6 transition-all duration-200 hover:shadow-lg`}
      style={{
        backgroundColor: bgColor,
        color: color,
        border: `2px solid var(--color-primary-600)`,
      }}
      onClick={onClick}
    >
      {<Icon fill={color} />}
      <div className="">
        <h3
          className={`border-b-2 p-2 border-[${color}] text-lg font-semibold`}
        >
          {title}
        </h3>
        <p className={`text-center text-lg text-[${color}] my-4`}>
          <span className="mr-4 text-[32px] font-bold">{count}</span>
          {t("management_user_page.account.count")}
        </p>
      </div>
    </div>
  );
};

export default function ManagementAccountPage() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"teacher" | "student" | null>("teacher");

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  const cards = [
    {
      id: "teacher",
      title: t("management_user_page.account.account_teacher"),
      count: 30,
      Icon: TeacherIcon,
    },
    {
      id: "student",
      title: t("management_user_page.account.account_student"),
      count: 100,
      Icon: StudentIcon,
    },
  ];

  const handleCardClick = (cardId: "teacher" | "student") => {
    setMode(cardId);
  };

  return (
    <Page title={t("management_user_page.account.title")}>
      <div className="p-6">
        <TitlePage
          title={t("management_user_page.account.title")}
          icon={ManagementAccountIcon}
        />

        <div className="flex gap-10">
          {cards.map((card) => (
            <CardSummary
              key={card.id}
              title={card.title}
              count={card.count}
              isActive={mode === card.id}
              onClick={() => handleCardClick(card.id as "teacher" | "student")}
              Icon={card.Icon}
            />
          ))}
        </div>

        {mode === "teacher" && <LecturerContent />}
        {mode === "student" && <StudentContent />}
      </div>
    </Page>
  );
}
