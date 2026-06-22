import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import clsx from "clsx";

interface AppFooterLink {
  label: string;
  href: string;
}

interface AppFooterProps {
  /** Override the copyright text. Defaults to i18n `footer.minimal.copyright`. */
  copyright?: ReactNode;
  /** Optional links rendered on the right (e.g. Trợ giúp, Điều khoản). */
  links?: AppFooterLink[];
  /** Extra classes for the <footer> wrapper. */
  className?: string;
}

/**
 * Shared, minimal app footer for internal admin pages.
 * Prop-driven so it can be customized per layout without editing the layout files.
 * (The full marketing footer lives in `app/layouts/Sideblock/footer/index.tsx`
 *  and is reserved for landing/public pages.)
 */
export function AppFooter({ copyright, links, className }: AppFooterProps) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer
      className={clsx(
        "dark:border-dark-600 mt-auto flex flex-col items-center gap-1 border-t border-gray-200 px-(--margin-x) py-3 sm:flex-row sm:justify-between",
        className,
      )}
    >
      <p className="dark:text-dark-300 text-center text-xs text-gray-500 sm:text-left">
        ©{" "}{year} UNI360 —{" "}
        {copyright ??
          t(
            "footer.minimal.copyright",
            "Công ty Cổ phần Tập đoàn Học Công nghệ Bách Khoa",
          )}
      </p>
      {links && links.length > 0 && (
        <nav className="flex items-center gap-4">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="dark:text-dark-300 dark:hover:text-primary-400 text-xs text-gray-500 hover:text-primary-600"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </footer>
  );
}
