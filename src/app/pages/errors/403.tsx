// Local Imports
import { Link } from "react-router";
import Authorize from "@/assets/illustrations/authorize.svg?react";
import { Page } from "@/components/shared/Page";
import { useThemeContext } from "@/app/contexts/theme/context";

// ----------------------------------------------------------------------

/**
 * 403 — Không có quyền truy cập.
 * Hiển thị khi người dùng (vd super_admin) mở trực tiếp link của chức năng
 * nằm ngoài phạm vi vai trò của họ (xem middleware/RouteRoleGuard).
 */
export default function Error403() {
  const {
    primaryColorScheme: primary,
    lightColorScheme: light,
    darkColorScheme: dark,
    isDark,
  } = useThemeContext();

  return (
    <Page title="Error 403">
      <main className="grid w-full grow grid-cols-1 place-items-center p-4">
        <div className="w-full max-w-[26rem] text-center">
          <Authorize
            className="w-full"
            style={{
              ["--primary" as string]: primary[500],
              ["--dark-500" as string]: isDark ? dark[500] : light[700],
            }}
          />
          <p className="text-primary-600 dark:text-primary-500 pt-4 text-7xl font-bold">
            403
          </p>
          <p className="dark:text-dark-50 pt-4 text-xl font-semibold text-gray-800">
            Không có quyền truy cập
          </p>
          <p className="dark:text-dark-200 pt-2 text-balance text-gray-500">
            Tài khoản của bạn không có quyền truy cập chức năng này.
          </p>
          <div className="pt-6">
            <Link
              to="/dashboards/home"
              className="bg-primary-600 hover:bg-primary-700 inline-flex h-10 items-center justify-center rounded-md px-5 text-sm font-medium text-white transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </main>
    </Page>
  );
}
