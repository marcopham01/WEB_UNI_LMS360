import clsx from "clsx";
import { forwardRef } from "react";
import { ComponentPropsWithoutRef } from "react";
import { Input, InputOwnProps } from "@/components/ui";

interface UniInputProps
  extends InputOwnProps,
    Omit<ComponentPropsWithoutRef<"input">, keyof InputOwnProps> {
  className?: string;
}

export const UniInput = forwardRef<HTMLInputElement, UniInputProps>(
  ({ className, classNames, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        {...props}
        className={className}
        classNames={{
          ...classNames,
          input: clsx(
            "!border-primary-500 placeholder:!text-primary-500 !rounded-xl !border-1",
            "focus:!border-primary-600 focus:!ring-primary-200 focus:!ring-1",
            "hover:!border-primary-600",
            "!text-primary-500 !bg-white",
            "!font-semibold",
            "placeholder:!font-semibold",
            // Dark mode styles
            "dark:!bg-dark-800 dark:!border-dark-600 dark:!text-dark-100",
            "dark:placeholder:!text-dark-400",
            "dark:focus:!border-primary-400 dark:focus:!ring-primary-300",
            "dark:hover:!border-primary-400",
            "min-h-12",
            classNames?.input,
          ),
          prefix: clsx(
            "!text-primary-500",
            "dark:!text-dark-400",
            classNames?.prefix,
          ),
          suffix: clsx(
            "!text-primary-500",
            "dark:!text-dark-400",
            classNames?.suffix,
          ),
        }}
      />
    );
  },
);

UniInput.displayName = "UniInput";
