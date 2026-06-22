import { ReactNode } from "react";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { Card } from "@/components/ui";

export interface ChartCardProps {
  title: string;
  /** Slot phụ bên phải tiêu đề (vd legend, filter) */
  action?: ReactNode;
  /** Caller truyền instance chart (ApexCharts) hoặc nội dung bất kỳ */
  children: ReactNode;
}

/** Wrapper card cho mọi chart — caller tự dựng chart bên trong. */
export function ChartCard({ title, action, children }: ChartCardProps) {
  return (
    <Card skin="shadow" className="flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="dark:text-dark-100 text-sm font-semibold text-gray-700">
          {title}
        </h3>
        {action}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </Card>
  );
}

const BRAND_PALETTE = [
  "#AD0119",
  "#d4203a",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#64748b",
];

export interface DonutChartProps {
  labels: string[];
  series: number[];
  height?: number;
  emptyText?: string;
}

/** Helper donut dùng brand palette. */
export function DonutChart({
  labels,
  series,
  height = 260,
  emptyText = "Chưa có dữ liệu",
}: DonutChartProps) {
  if (!series.length || series.every((v) => v === 0)) {
    return <EmptyChart text={emptyText} />;
  }
  const options: ApexOptions = {
    chart: { type: "donut", fontFamily: "inherit" },
    labels,
    colors: BRAND_PALETTE,
    legend: { position: "bottom", labels: { colors: "#94a3b8" } },
    dataLabels: { enabled: true },
    stroke: { width: 0 },
    plotOptions: { pie: { donut: { size: "62%" } } },
    tooltip: { theme: "dark" },
  };
  return (
    <ReactApexChart
      type="donut"
      options={options}
      series={series}
      height={height}
    />
  );
}

export interface BarChartProps {
  categories: string[];
  series: { name: string; data: number[] }[];
  height?: number;
  horizontal?: boolean;
  emptyText?: string;
}

/** Helper bar dùng brand palette. */
export function BarChart({
  categories,
  series,
  height = 260,
  horizontal = false,
  emptyText = "Chưa có dữ liệu",
}: BarChartProps) {
  const hasData = series.some((s) => s.data.some((v) => v !== 0));
  if (!categories.length || !hasData) {
    return <EmptyChart text={emptyText} />;
  }
  const options: ApexOptions = {
    chart: { type: "bar", fontFamily: "inherit", toolbar: { show: false } },
    colors: BRAND_PALETTE,
    plotOptions: { bar: { horizontal, borderRadius: 4, columnWidth: "55%" } },
    dataLabels: { enabled: false },
    xaxis: { categories, labels: { style: { colors: "#94a3b8" } } },
    yaxis: { labels: { style: { colors: "#94a3b8" } } },
    grid: { borderColor: "rgba(148,163,184,0.2)" },
    legend: { labels: { colors: "#94a3b8" } },
    tooltip: { theme: "dark" },
  };
  return (
    <ReactApexChart
      type="bar"
      options={options}
      series={series}
      height={height}
    />
  );
}

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="dark:text-dark-300 flex h-[220px] items-center justify-center text-sm text-gray-400">
      {text}
    </div>
  );
}

export default ChartCard;
