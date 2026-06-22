import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";

import { Tabs, type TabItem } from "@/components/ui";
import { Page } from "@/components/shared/Page";
import { PageHeader } from "@/components/shared/PageHeader";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { semestersApi, type Semester } from "@/apis/modules/semesters";

import ChinhKhoaTab from "./components/tabs/ChinhKhoaTab";
import MoRongTuDoTab from "./components/tabs/MoRongTuDoTab";
import useChinhKhoaTabHandle from "./hooks/useChinhKhoaTabHandle";

function extractSemesters(res: unknown): Semester[] {
  const r = res as
    | { data?: { items?: Semester[]; list?: Semester[] }; items?: Semester[] }
    | undefined;
  const root = (r?.data ?? r ?? {}) as { items?: Semester[]; list?: Semester[] };
  const arr = root.items ?? root.list ?? (Array.isArray(r) ? r : []);
  return Array.isArray(arr) ? (arr as Semester[]) : [];
}

const MyCoursesPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // Lọc lớp học phần theo học kỳ. undefined = "Tất cả học kỳ" (mặc định an toàn,
  // không lọc → không vô tình ẩn hết lớp khi data chưa gắn đúng kỳ).
  const [semesterId, setSemesterId] = useState<number | undefined>(undefined);

  // Tab "Chính khoá" nay đọc course_sections (D-A) thay vì h5p_course rời.
  const { sections, isLoading } = useChinhKhoaTabHandle(semesterId);

  const { data: semestersRes } = useQuery({
    queryKey: ["semesters", "my-courses-filter"],
    queryFn: () => semestersApi.list({ per_page: -1 }),
  });
  const semesters = useMemo(() => extractSemesters(semestersRes), [semestersRes]);

  const semesterOptions = useMemo(
    () => [
      {
        value: "",
        label: t("classsection_course.my_courses.all_semesters", "Tất cả học kỳ"),
      },
      ...semesters.map((s) => ({
        value: String(s.id),
        label: s.name || s.code,
      })),
    ],
    [semesters, t],
  );

  const tabs: TabItem[] = [
    {
      id: "chinh_khoa",
      title: t("classsection_course.my_courses.chuong_trinh_chinh_khoa"),
      content: <ChinhKhoaTab sections={sections} isLoading={isLoading} />,
    },
    {
      id: "mo_rong_tu_do",
      title: t("classsection_course.my_courses.chuong_trinh_mo_rong_tu_do"),
      content: <MoRongTuDoTab />,
    },
  ];

  // Read tab from URL on mount
  useEffect(() => {
    const tabId = searchParams.get("tab");
    const tabIndex = tabs.findIndex((tab) => tab.id === tabId);
    if (tabIndex !== -1) {
      setActiveTabIndex(tabIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (index: number) => {
    setActiveTabIndex(index);
    const tab = tabs[index];
    if (tab) {
      setSearchParams({ tab: tab.id }, { replace: true });
    }
  };

  return (
    <Page title={t("classsection_course.my_courses.my_course")}>
      <div className="p-6">
        <PageHeader title={t("classsection_course.my_courses.my_course")} />

        {/* Bộ lọc học kỳ — chỉ áp dụng cho tab "Chính khoá" (lớp học phần). */}
        {activeTabIndex === 0 && (
          <div className="mt-4 flex items-center gap-2">
            <span className="dark:text-dark-200 shrink-0 text-sm font-medium text-gray-700">
              {t("classsection_course.my_courses.semester", "Học kỳ")}:
            </span>
            <div className="w-full max-w-xs">
              <UniSelectForm
                options={semesterOptions}
                value={semesterId === undefined ? "" : String(semesterId)}
                onChange={(v: string) =>
                  setSemesterId(v ? Number(v) : undefined)
                }
              />
            </div>
          </div>
        )}

        {/* Nút "Thêm khoá học mới" đã chuyển vào tab "Mở rộng tự do" (A5):
            luồng chính khoá KHÔNG tạo khoá rời — lớp học phần do module Lớp học
            phần / Kế hoạch giảng dạy tạo. */}
        <Tabs
          tabs={tabs}
          selectedIndex={activeTabIndex}
          onChange={handleTabChange}
        />
      </div>
    </Page>
  );
};

export default MyCoursesPage;
