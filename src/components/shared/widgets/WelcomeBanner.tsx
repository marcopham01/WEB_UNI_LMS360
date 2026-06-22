import { ReactNode } from "react";

export interface WelcomeBannerProps {
  /** Lời chào, vd "Xin chào, Quản trị viên" */
  greeting: string;
  /** Nhãn vai trò hiển thị (ROLE_LABEL_VI) */
  roleLabel?: string;
  /** Niên khóa hiện tại (props từ data) */
  academicYear?: string;
  /** Học kỳ hiện tại */
  semester?: string;
  /** Slot tuỳ chọn bên phải (vd nút hành động) */
  action?: ReactNode;
}

/**
 * Banner chào mừng đầu dashboard — role-agnostic, nhận mọi nội dung qua props.
 */
export function WelcomeBanner({
  greeting,
  roleLabel,
  academicYear,
  semester,
  action,
}: WelcomeBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#AD0119] to-[#d4203a] px-5 py-6 text-white shadow-soft sm:px-7">
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-wide sm:text-2xl">
            {greeting}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/85">
            {roleLabel && (
              <span className="rounded-full bg-white/20 px-3 py-0.5 font-medium">
                {roleLabel}
              </span>
            )}
            {academicYear && (
              <span className="rounded-full bg-white/15 px-3 py-0.5">
                {academicYear}
              </span>
            )}
            {semester && (
              <span className="rounded-full bg-white/15 px-3 py-0.5">
                {semester}
              </span>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-16 right-24 h-48 w-48 rounded-full bg-white/5" />
    </div>
  );
}

export default WelcomeBanner;
