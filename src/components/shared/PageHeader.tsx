import { ElementType, ReactNode } from "react";
import clsx from "clsx";
import { BackButton } from "./BackButton";

interface PageHeaderProps {
  icon?: ElementType;
  title: string;
  subtitle?: string;
  /** Right-aligned actions on the same row as the title (e.g. "Thêm mới" button). */
  actions?: ReactNode;
  className?: string;
  iconClassName?: string;
  titleClassName?: string;
  /**
   * When truthy, renders a BackButton above the header row.
   * Pass `true` to navigate(-1), or a path string to navigate to that path.
   */
  back?: boolean | string;
}

export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
  className,
  iconClassName,
  titleClassName,
  back,
}: PageHeaderProps) {
  return (
    <div className={clsx("mb-6", className)}>
      {back && (
        <BackButton to={typeof back === "string" ? back : undefined} />
      )}
      <div
        className="flex flex-wrap items-center gap-4"
      >
      {Icon && (
        <span className="bg-primary-50 dark:bg-primary-500/10 flex size-11 shrink-0 items-center justify-center rounded-xl">
          <Icon
            className={clsx("text-primary-600 size-6 shrink-0", iconClassName)}
          />
        </span>
      )}
      <div className="min-w-0">
        <h1
          className={clsx(
            "text-xl font-semibold lg:text-2xl xl:text-3xl",
            titleClassName,
          )}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2 ltr:ml-auto rtl:mr-auto">
          {actions}
        </div>
      )}
      </div>
    </div>
  );
}
