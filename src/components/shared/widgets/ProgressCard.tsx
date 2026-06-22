import { Card } from "@/components/ui";

export interface ProgressItem {
  label: string;
  value: number;
  max: number;
}

export interface ProgressCardProps {
  title: string;
  items: ProgressItem[];
  emptyText?: string;
}

/** Thẻ thanh tiến độ — mỗi item một progress bar. */
export function ProgressCard({
  title,
  items,
  emptyText = "Chưa có dữ liệu",
}: ProgressCardProps) {
  return (
    <Card skin="shadow" className="flex h-full flex-col p-4">
      <h3 className="dark:text-dark-100 mb-4 text-sm font-semibold text-gray-700">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="dark:text-dark-300 text-sm text-gray-400">{emptyText}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((it, i) => {
            const pct = it.max > 0 ? Math.min(100, Math.round((it.value / it.max) * 100)) : 0;
            return (
              <div key={i}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="dark:text-dark-200 text-gray-600">{it.label}</span>
                  <span className="dark:text-dark-300 text-gray-400">
                    {it.value}/{it.max}
                  </span>
                </div>
                <div className="dark:bg-dark-500 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-[#AD0119] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default ProgressCard;
