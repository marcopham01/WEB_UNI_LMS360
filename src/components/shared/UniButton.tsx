import clsx from "clsx";
import { forwardRef, ReactNode } from "react";
import { Button, ButtonProps } from "@/components/ui";

export type UniButtonVariant =
  | "orange" // Thêm khoa mới
  | "purple" // Thêm mới bằng file
  | "navy" // Tải xuống file mẫu
  | "green" // Xuất Excel
  | "blue" // Xuất PDF
  | "cyan" // Xuất PDF (alternative)
  | "red" // Xóa
  | "primary" // primary
  | "outline" // outline
  | "ghost"; // ghost

interface UniButtonProps extends Omit<ButtonProps, "color" | "variant"> {
  variant: UniButtonVariant;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<UniButtonVariant, string> = {
  orange:
    "bg-orange-500 hover:bg-orange-600 focus:bg-orange-600 text-white border-orange-500",
  purple:
    "bg-purple-500 hover:bg-purple-600 focus:bg-purple-600 text-white border-purple-500",
  navy: "bg-slate-700 hover:bg-slate-800 focus:bg-slate-800 text-white border-slate-700",
  green:
    "bg-green-500 hover:bg-green-600 focus:bg-green-600 text-white border-green-500",
  blue: "bg-blue-500 hover:bg-blue-600 focus:bg-blue-600 text-white border-blue-500",
  cyan: "bg-cyan-500 hover:bg-cyan-600 focus:bg-cyan-600 text-white border-cyan-500",
  red: "bg-red-500 hover:bg-red-600 focus:bg-red-600 text-white border-red-500",
  primary:
    "bg-primary-500 hover:bg-primary-600 focus:bg-primary-600 text-white border-primary-500",
  outline:
    "border border-primary-500 hover:bg-primary-500/[.05] focus:bg-primary-500/[.05] text-primary-500",
  ghost:
    "hover:bg-gray-300/20 focus:bg-gray-300/20 text-gray-700 active:bg-gray-300/25 dark:text-dark-200 dark:hover:bg-dark-300/10 dark:focus:bg-dark-300/10 dark:active:bg-dark-300/20",
};

const darkModeStyles: Record<UniButtonVariant, string> = {
  orange:
    "dark:bg-dark-800 dark:hover:bg-dark-800 dark:focus:bg-dark-800 dark:!text-white dark:!border-black",
  purple:
    "dark:bg-dark-800 dark:hover:bg-dark-800 dark:focus:bg-dark-800 dark:!text-white dark:!border-black",
  navy: "dark:bg-dark-800 dark:hover:bg-dark-800 dark:focus:bg-dark-800 dark:!text-white dark:!border-black",
  green:
    "dark:bg-dark-800 dark:hover:bg-dark-800 dark:focus:bg-dark-800 dark:!text-white dark:!border-black",
  blue: "dark:bg-dark-800 dark:hover:bg-dark-800 dark:focus:bg-dark-800 dark:!text-white dark:!border-black",
  cyan: "dark:bg-dark-800 dark:hover:bg-dark-800 dark:focus:bg-dark-800 dark:!text-white dark:!border-black",
  red: "dark:bg-dark-800 dark:hover:bg-dark-800 dark:focus:bg-dark-800 dark:!text-white dark:!border-black",
  primary:
    "dark:bg-primary-500 dark:hover:bg-primary-500 dark:focus:bg-primary-500 dark:!text-white dark:!border-primary-500",
  outline:
    "dark:border-primary-500 dark:bg-white dark:text-primary-500 dark:focus:bg-primary-500/10",
  ghost:
    "dark:bg-gray-300/20 dark:hover:bg-gray-300/20 dark:focus:bg-gray-300/20 dark:!text-dark-200 dark:!border-dark-300",
};

export const UniButton = forwardRef<HTMLButtonElement, UniButtonProps>(
  ({ variant, icon, children, className, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        {...props}
        unstyled={true}
        color="neutral"
        className={clsx(
          "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium",
          "transition-all duration-200 ease-in-out",
          "dark:focus:ring-offset-dark-800 focus:ring-1 focus:ring-offset-1 focus:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "h-9",
          variantStyles[variant],
          darkModeStyles[variant],
          variant === "orange" &&
            "focus:ring-orange-500 dark:focus:ring-orange-400",
          variant === "purple" &&
            "focus:ring-purple-500 dark:focus:ring-purple-400",
          variant === "navy" &&
            "focus:ring-slate-500 dark:focus:ring-slate-400",
          variant === "green" &&
            "focus:ring-green-500 dark:focus:ring-green-400",
          variant === "blue" && "focus:ring-blue-500 dark:focus:ring-blue-400",
          variant === "cyan" && "focus:ring-cyan-500 dark:focus:ring-cyan-400",
          variant === "red" && "focus:ring-red-500 dark:focus:ring-red-400",
          variant === "primary" &&
            "focus:ring-primary-500 dark:focus:ring-primary-400",
          variant === "outline" &&
            "focus:ring-primary-500 dark:focus:ring-primary-400",
          className,
        )}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span>{children}</span>
      </Button>
    );
  },
);

UniButton.displayName = "UniButton";
