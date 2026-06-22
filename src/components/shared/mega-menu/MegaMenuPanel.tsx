import clsx from "clsx";

import { MegaTopItem } from "@/app/navigation/buildMegaMenu";
import { MegaMenuColumn } from "./MegaMenuColumn";

export function MegaMenuPanel({
  item,
  onNavigate,
  alignRight,
}: {
  item: MegaTopItem;
  onNavigate?: () => void;
  alignRight?: boolean;
}) {
  const columns = item.columns ?? [];
  const multi = columns.length > 1;

  return (
    <div
      className={clsx(
        "dark:bg-dark-700 dark:border-dark-600 absolute top-full z-30 mt-1 rounded-xl border border-gray-200 bg-white p-4 shadow-xl",
        alignRight ? "right-0" : "left-0",
        multi ? "flex gap-6" : "min-w-[14rem]",
      )}
    >
      {columns.map((col) => (
        <MegaMenuColumn
          key={col.id}
          data={col}
          showTitle={multi}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
}
