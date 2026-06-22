import React from "react";

export function LoadingBlock({ text }: { text: React.ReactNode }) {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-red-600"></div>
        <p className="dark:text-dark-100">{text}</p>
      </div>
    </div>
  );
}
