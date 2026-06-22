import React from "react";

interface InfoRowProps {
  label: React.ReactNode;
  value: React.ReactNode;
}

export function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="dark:border-dark-600 flex justify-between border-b border-gray-100 pb-3">
      <span className="dark:text-dark-300 text-sm text-gray-600">{label}</span>
      <span className="dark:text-dark-100 text-sm font-medium text-gray-900">
        {value}
      </span>
    </div>
  );
}
