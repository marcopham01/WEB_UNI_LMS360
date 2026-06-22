// Import Dependencies
import clsx from "clsx";
import { ReactNode } from "react";

// ----------------------------------------------------------------------

export type InputErrorMsgProps = {
  when: boolean;
  children: ReactNode;
  className?: string;
};

export function InputErrorMsg({
  when,
  children,
  className,
}: InputErrorMsgProps) {
  return when ? (
    <span
      className={clsx(
        "input-text-error text-error dark:text-error-lighter mt-1 text-xs",
        className,
      )}
    >
      {children}
    </span>
  ) : null;
}
