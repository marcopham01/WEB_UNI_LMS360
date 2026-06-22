import React from "react";

const NotificationAndInteractionTab = () => {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Thông báo & Tương tác</h2>
      <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/40 p-10 flex flex-col items-center gap-3 text-center">
        <div className="rounded-full bg-blue-100 dark:bg-blue-900/30 p-4">
          <svg className="h-10 w-10 text-blue-500 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </div>
        <div>
          <p className="font-medium text-gray-700 dark:text-gray-300">Chức năng đang được phát triển</p>
          <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
            Tính năng thông báo và tương tác sẽ sớm ra mắt, cho phép gửi thông báo đến sinh viên trong lớp và theo dõi phản hồi.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotificationAndInteractionTab;
