import { useTranslation } from "react-i18next";

import { LoadingBlock } from "@/components/shared/entity/LoadingBlock";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { CourseSectionCard } from "../../type";
import CourseSectionItem from "../ui/CourseSectionItem";

interface ChinhKhoaTabProps {
  sections: CourseSectionCard[];
  isLoading?: boolean;
}

const ChinhKhoaTab = ({ sections, isLoading }: ChinhKhoaTabProps) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <LoadingBlock text={t("academic_ops.common.loading", "Đang tải...")} />
    );
  }

  if (sections.length === 0) {
    return (
      <div className="px-6 pb-6">
        <EmptyState
          text={t(
            "classsection_course.my_courses.no_sections",
            "Chưa có lớp học phần nào",
          )}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 px-6 pb-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {sections.map((section) => (
        <CourseSectionItem key={section.id} section={section} />
      ))}
    </div>
  );
};

export default ChinhKhoaTab;
