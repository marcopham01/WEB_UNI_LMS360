import React from "react";

interface ErrorRetryBlockProps {
  message: React.ReactNode;
  retryText: React.ReactNode;
  onRetry: () => void;
}

export function ErrorRetryBlock({
  message,
  retryText,
  onRetry,
}: ErrorRetryBlockProps) {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="text-center">
        <p className="mb-4 text-red-600 dark:text-red-400">{message}</p>
        <button
          onClick={onRetry}
          className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          {retryText}
        </button>
      </div>
    </div>
  );
}
