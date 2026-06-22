import React, { useEffect, useState } from "react";
import { Row } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import FilterSection, { FilterStudentProps } from "./FilterSection";
import AccountStudentTable, { AccountStudent } from "./account-student-table";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";
import { StudentApi } from "@/apis/modules/students";

const StudentContent = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<FilterStudentProps>({
    status: "",
    faculty_id: "",
    major_id: "",
    training_program: "",
    academic_year: "",
    nominal_class: "",
    keyword: "",
  });
  const [students, setStudents] = useState<AccountStudent[]>([]);
  const [loading, setLoading] = useState(false);

  // Reset password modal
  const [resetModal, setResetModal] = useState<{
    open: boolean;
    row: Row<AccountStudent> | null;
  }>({ open: false, row: null });
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  useEffect(() => {
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await StudentApi.getStudents({
        page_id: 1,
        per_page: 100,
        status: filters.status || undefined,
        faculty_id: filters.faculty_id
          ? parseInt(filters.faculty_id)
          : undefined,
        major_id: filters.major_id ? parseInt(filters.major_id) : undefined,
      });
      setStudents(
        (response.items || []).map((s) => ({
          ...s,
          is_locked: s.status === "inactive",
        })),
      );
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (
    field: keyof FilterStudentProps,
    value: string,
  ) => {
    setFilters({ ...filters, [field]: value });
  };

  const handleViewRow = (row: Row<AccountStudent>) => {
    navigate(`/management-user/student/detail/${row.original.id}`);
  };

  const handleEditRow = (row: Row<AccountStudent>) => {
    navigate(`/management-user/student/detail/${row.original.id}?mode=edit`);
  };

  const handleLockToggle = async (
    row: Row<AccountStudent>,
    isLocked: boolean,
  ) => {
    const name = row.original.fullname || row.original.code || "sinh viên";
    const actionLabel = isLocked ? "khóa" : "mở khóa";
    if (
      !window.confirm(
        `Xác nhận ${actionLabel} đăng nhập của sinh viên "${name}"?`,
      )
    )
      return;

    try {
      setActionLoading(true);
      await ApiService.axiosRequest(
        `${ENDPOINT.V3}/students/${row.original.id}`,
        {
          method: "PATCH",
          data: JSON.stringify({ status: isLocked ? "inactive" : "active" }),
          headers: { "Content-Type": "application/json" },
        },
        undefined,
        { showError: true, showWarn: true },
      );
      setFeedback({
        type: "success",
        msg: `Đã ${actionLabel} đăng nhập của "${name}" thành công`,
      });
      fetchStudents();
    } catch {
      setFeedback({
        type: "error",
        msg: `${actionLabel} đăng nhập thất bại. Vui lòng thử lại.`,
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetPassword = (row: Row<AccountStudent>) => {
    setResetModal({ open: true, row });
    setNewPassword("");
    setPasswordError("");
  };

  const handleResetPasswordSubmit = async () => {
    if (!resetModal.row) return;
    if (!newPassword || newPassword.length < 6) {
      setPasswordError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }
    try {
      setActionLoading(true);
      await ApiService.axiosRequest(
        `${ENDPOINT.V3}/manage_students/reset_password`,
        {
          method: "POST",
          data: JSON.stringify({
            user_id: resetModal.row.original.user_id,
            password: newPassword,
          }),
          headers: { "Content-Type": "application/json" },
        },
        undefined,
        { showError: true, showWarn: true },
      );
      setResetModal({ open: false, row: null });
      setNewPassword("");
      setFeedback({ type: "success", msg: "Đặt lại mật khẩu thành công" });
    } catch {
      setFeedback({
        type: "error",
        msg: "Đặt lại mật khẩu thất bại. Vui lòng thử lại.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      {/* Feedback banner */}
      {feedback && (
        <div
          className={`mb-4 rounded-lg px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300"
              : "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {/* Reset password modal */}
      {resetModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
              Đặt lại mật khẩu
            </h3>
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Sinh viên:{" "}
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {resetModal.row?.original.fullname ||
                  resetModal.row?.original.code}
              </span>
            </p>
            <div className="mb-1">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Mật khẩu mới
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError("");
                }}
                placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                onKeyDown={(e) =>
                  e.key === "Enter" && handleResetPasswordSubmit()
                }
                autoFocus
              />
              {passwordError && (
                <p className="mt-1 text-xs text-red-600">{passwordError}</p>
              )}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setResetModal({ open: false, row: null })}
                disabled={actionLoading}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Hủy
              </button>
              <button
                onClick={handleResetPasswordSubmit}
                disabled={actionLoading}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {actionLoading ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="my-8">
        <FilterSection filters={filters} onFilterChange={handleFilterChange} />
      </div>
      <div className="my-8">
        <h1 className="text-2xl font-bold">
          {t("management_user_page.account.account_students")}
        </h1>
        <p className="my-4 text-lg font-bold">
          {t("common.result")}: {students.length}
        </p>
      </div>
      <div>
        <AccountStudentTable
          data={students}
          onViewRow={handleViewRow}
          onEditRow={handleEditRow}
          onLockToggle={handleLockToggle}
          onResetPassword={handleResetPassword}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default StudentContent;
