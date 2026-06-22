import { useTranslation } from "react-i18next";

import { MegaColumn } from "@/app/navigation/buildMegaMenu";
import { MegaMenuLink } from "./MegaMenuLink";

export function MegaMenuColumn({
  data,
  showTitle,
  onNavigate,
}: {
  data: MegaColumn;
  showTitle?: boolean;
  onNavigate?: () => void;
}) {
  const { t } = useTranslation();
  const title = data.transKey ? t(data.transKey) : data.title;

  return (
    <div className="min-w-[12rem] flex-1">
      {showTitle && title && (
        <p className="dark:text-dark-300 mb-2 px-3 text-xs font-semibold tracking-wider text-gray-400 uppercase">
          {title}
        </p>
      )}
      <div className="flex flex-col gap-0.5">
        {data.links.map((link) => (
          <MegaMenuLink key={link.id} data={link} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}
