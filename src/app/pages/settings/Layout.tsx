// Import Dependencies
import { Outlet } from "react-router";
import { useTranslation } from "react-i18next";

// Local Imports
import { Page } from "@/components/shared/Page";
import { Card } from "@/components/ui";

// ----------------------------------------------------------------------

export default function Settings() {
  const { t } = useTranslation();

  return (
    <Page title={t("settings_page.general.title")}>
      <main className="grid flex-1 grid-cols-1 place-content-start">
        <Card className="h-full w-full p-4 sm:px-5 2xl:mx-auto 2xl:max-w-5xl">
          <Outlet />
        </Card>
      </main>
    </Page>
  );
}
