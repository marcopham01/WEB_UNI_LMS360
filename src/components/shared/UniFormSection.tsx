import { ReactNode } from "react";

type UniFormSectionProps = {
  children: ReactNode;
  className?: string;
};

export default function UniFormSection({
  children,
  className = "",
}: UniFormSectionProps) {
  return (
    <div
      className={`bg-primary-50/10 dark:bg-dark-700/50 dark:border-dark-600 space-y-4 rounded-xl border border-[#F4BD9E] p-4 ${className}`}
    >
      {children}
    </div>
  );
}
