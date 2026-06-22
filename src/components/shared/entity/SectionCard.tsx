import React from "react";

export function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark:bg-dark-800 rounded-lg bg-white p-8 shadow-sm">
      {children}
    </div>
  );
}
