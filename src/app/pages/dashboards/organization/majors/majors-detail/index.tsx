import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { AcademicCapIcon } from "@heroicons/react/24/outline";

import MajorsApi from "@/apis/modules/majors";
import { PageHeader } from "@/components/shared/PageHeader";

export default function MajorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();

  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["major", id],
    queryFn: () => MajorsApi.fetchMajorById(Number(id)),
    enabled: !!id && !isNaN(Number(id)),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const major = (response as any)?.data?.major ?? (response as any)?.data ?? null;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <div className="border-primary-600 mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-b-2" />
          <p className="text-sm text-gray-500">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="mb-2 text-sm text-red-500">
            {error instanceof Error ? error.message : "Không thể tải thông tin ngành"}
          </p>
        </div>
      </div>
    );
  }

  if (!major) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-gray-400">Không tìm thấy ngành học</p>
      </div>
    );
  }

  const isActive = major.status === "active";

  const fields: Array<{ label: string; value: React.ReactNode }> = [
    { label: "Mã ngành", value: major.code },
    { label: "Tên ngành", value: major.title },
    ...(major.english_title ? [{ label: "Tên tiếng Anh", value: major.english_title }] : []),
    {
      label: "Trạng thái",
      value: (
        <span className={isActive ? "font-medium text-green-600" : "font-medium text-red-500"}>
          {isActive ? "Đang hoạt động" : "Không hoạt động"}
        </span>
      ),
    },
    { label: "Khoa", value: major.faculty_name ?? `ID: ${major.faculty_id}` },
    ...(major.faculty_code ? [{ label: "Mã khoa", value: major.faculty_code }] : []),
    ...(major.number_of_programs != null
      ? [{ label: "Số chương trình đào tạo", value: String(major.number_of_programs) }]
      : []),
    ...(major.training_program_count != null
      ? [{ label: "Số CTĐT thực tế", value: String(major.training_program_count) }]
      : []),
    {
      label: "Ngày tạo",
      value: major.created_at
        ? new Date(major.created_at).toLocaleDateString("vi-VN")
        : "—",
    },
    {
      label: "Cập nhật lần cuối",
      value: major.updated_at
        ? new Date(major.updated_at).toLocaleDateString("vi-VN")
        : "—",
    },
    ...(major.updated_by_username
      ? [{ label: "Người cập nhật", value: major.updated_by_username }]
      : []),
  ];

  return (
    <div className="dark:bg-dark-900 min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        icon={AcademicCapIcon}
        title={major.title}
        subtitle={`Mã ngành: ${major.code}`}
        back="/organization/majors"
      />

      <div className="dark:bg-dark-800 dark:border-dark-600 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="dark:border-dark-600 border-b border-gray-100 px-6 py-4">
          <h2 className="dark:text-dark-100 text-base font-semibold text-gray-800">
            Thông tin ngành học
          </h2>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-dark-600">
          {fields.map(({ label, value }) => (
            <div key={label} className="flex items-start px-6 py-3.5">
              <span className="dark:text-dark-400 w-52 shrink-0 text-sm text-gray-500">
                {label}
              </span>
              <span className="dark:text-dark-100 text-sm text-gray-800">
                {value ?? "—"}
              </span>
            </div>
          ))}
        </div>

        {major.description && (
          <div className="dark:border-dark-600 border-t border-gray-100 px-6 py-4">
            <p className="dark:text-dark-400 mb-1.5 text-sm text-gray-500">Mô tả</p>
            <p className="dark:text-dark-100 text-sm leading-relaxed text-gray-700">
              {major.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
