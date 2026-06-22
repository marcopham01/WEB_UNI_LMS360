import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import React from "react";

interface EntityBackHeaderProps {
  title: React.ReactNode;
  icon?: React.ComponentType<any>;
  backText?: React.ReactNode;
}

export function EntityBackHeader({
  title,
  icon,
  backText,
}: EntityBackHeaderProps) {
  return (
    <>
      <div className="mb-6 flex items-center">
        <Button
          onClick={() => window.history.back()}
          className="dark:text-dark-300 dark:hover:text-dark-100 flex items-center bg-transparent text-sm text-gray-600 hover:bg-transparent hover:text-gray-900"
        >
          <svg
            className="mr-2 h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {backText}
        </Button>
      </div>
      <PageHeader title={String(title)} icon={icon || (() => null)} />
    </>
  );
}
