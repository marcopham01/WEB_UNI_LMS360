import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import clsx from "clsx";

import { MegaLink } from "@/app/navigation/buildMegaMenu";

export function MegaMenuLink({
  data,
  onNavigate,
}: {
  data: MegaLink;
  onNavigate?: () => void;
}) {
  const { t } = useTranslation();
  const label = data.transKey ? t(data.transKey) : data.title;

  return (
    <NavLink
      to={data.path}
      onClick={onNavigate}
      className={({ isActive }) =>
        clsx(
          "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400 font-medium"
            : "dark:text-dark-200 dark:hover:bg-dark-600 text-gray-600 hover:bg-gray-100 hover:text-gray-900",
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={clsx(
              "size-1.5 shrink-0 rounded-full",
              isActive ? "bg-primary-500" : "bg-gray-300 dark:bg-dark-400",
            )}
          />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
}
