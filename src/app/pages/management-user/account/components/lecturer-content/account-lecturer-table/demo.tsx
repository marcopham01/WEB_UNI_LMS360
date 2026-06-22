import React from "react";
import AccountLecturerTable from "./index";

// Demo data
const demoData = [
  {
    id: 1,
    user_id: 1,
    user_fullname: "Nguyễn Văn A",
    user_email: "nvana@gmail.com",
    user_phone: "090999999",
    user_gender: "male",
    user_birthday: "1960-01-01",
    user_address: "123 Đường ABC, Quận 1, TP.HCM",
    employee_code: "20154047",
    position: "Giảng viên",
    faculty_id: 1,
    faculty_name: "Công nghệ thông tin",
    faculty_code: "CNTT",
    major_id: 1,
    major_name: "Hệ thống mạng",
    major_code: "HTM",
    academic_title: "Thạc sĩ",
    academic_degree: "Thạc sĩ",
    employment_type: "chinh_thuc",
    specialization: "Mạng máy tính",
    hire_date: "2020-01-01",
    teaching_experience: 5,
    certificates: "CCNA, CCNP",
    notes: "Giảng viên có kinh nghiệm",
    status: "inactive",
    created_at: "2020-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    // Account specific fields
    username: "nguyenvana4047",
    role: "lecturer",
    cccd: "0123456789",
    is_locked: true,
  },
  {
    id: 2,
    user_id: 2,
    user_fullname: "Nguyễn Văn B",
    user_email: "nvanb@gmail.com",
    user_phone: "090999998",
    user_gender: "male",
    user_birthday: "1970-01-01",
    user_address: "456 Đường XYZ, Quận 2, TP.HCM",
    employee_code: "20154046",
    position: "Hiệu trưởng",
    faculty_id: 2,
    faculty_name: "Quản trị kinh doanh",
    faculty_code: "QTKD",
    major_id: 2,
    major_name: "Quản trị doanh nghiệp",
    major_code: "QTDN",
    academic_title: "Tiến sĩ",
    academic_degree: "Tiến sĩ",
    employment_type: "chinh_thuc",
    specialization: "Quản trị chiến lược",
    hire_date: "2015-01-01",
    teaching_experience: 10,
    certificates: "MBA, PhD",
    notes: "Hiệu trưởng có nhiều kinh nghiệm",
    status: "active",
    created_at: "2015-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    // Account specific fields
    username: "nguyenvanb4048",
    role: "principal",
    cccd: "0223456789",
    is_locked: true,
  },
];

const AccountLecturerTableDemo = () => {
  const handleViewRow = (row: any) => {
    console.log("View row:", row.original);
  };

  const handleEditRow = (row: any) => {
    console.log("Edit row:", row.original);
  };

  const handleLockToggle = (row: any, isLocked: boolean) => {
    console.log(
      "Toggle lock for:",
      row.original.user_fullname,
      "locked:",
      isLocked,
    );
  };

  const handleResetPassword = (row: any) => {
    console.log("Reset password for:", row.original.user_fullname);
  };

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Account Lecturer Table Demo</h1>
      <AccountLecturerTable
        data={demoData}
        onViewRow={handleViewRow}
        onEditRow={handleEditRow}
        onLockToggle={handleLockToggle}
        onResetPassword={handleResetPassword}
        loading={false}
      />
    </div>
  );
};

export default AccountLecturerTableDemo;
