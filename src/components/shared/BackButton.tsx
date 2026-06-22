import { useNavigate } from "react-router";
import { ArrowLeftIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";

interface BackButtonProps {
  /** If provided, navigate to this path. Otherwise navigate(-1). */
  to?: string;
  /** Button label. Defaults to "Quay lại". */
  label?: string;
  className?: string;
}

export function BackButton({ to, label = "Quay lại", className }: BackButtonProps) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => (to ? navigate(to) : navigate(-1 as any))}
      className={clsx(
        "group mb-4 flex items-center gap-1.5 text-sm text-gray-500 transition-colors",
        "hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400",
        className,
      )}
    >
      <ArrowLeftIcon className="size-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
      <span className="font-medium">{label}</span>
    </button>
  );
}
