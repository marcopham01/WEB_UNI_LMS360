// Import Dependencies
import React from "react";
import { LockClosedIcon, EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Navigate, useNavigate } from "react-router";
import { toast } from "sonner";

// Local Imports
import Logo from "@/assets/appLogo.svg?react";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { SwitchMode } from "@/components/template/SwitchMode";
import { Button, Card, Input, InputErrorMsg } from "@/components/ui";
import { AuthApi } from "@/apis/modules/auth";
import { useAuthStore } from "@/stores/authStore";
import { Page } from "@/components/shared/Page";
import {
  ACCOUNT_PROGRESS_NORMAL,
  GHOST_ENTRY_PATH,
  HOME_PATH,
} from "@/constants/app";

// ----------------------------------------------------------------------

interface FormValues {
  newPassword: string;
  confirmedNewPassword: string;
}

// Mirror the BE password rule (IsValidPassword): >= 8 chars, at least one
// uppercase, one lowercase and one digit.
const isStrongPassword = (value: string) =>
  value.length >= 8 &&
  /[A-Z]/.test(value) &&
  /[a-z]/.test(value) &&
  /[0-9]/.test(value);

export default function ChangePassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const storeLogin = useAuthStore((s) => s.login);
  const storeLogout = useAuthStore((s) => s.logout);
  const needsPasswordChange = useAuthStore((s) => s.needsPasswordChange());

  const handleBackToLogin = () => {
    storeLogout();
    navigate(GHOST_ENTRY_PATH, { replace: true });
  };

  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { newPassword: "", confirmedNewPassword: "" },
  });

  const mutation = useMutation({
    mutationFn: AuthApi.requiredChangePassword,
    onMutate: () => setErrorMessage(null),
    onSuccess: (res: any) => {
      const body = res?.data ?? res;
      const token = body?.access_token;
      const refreshToken = body?.refresh_token;
      const user = body?.user;
      if (!token || !user) {
        setErrorMessage(t("auth.invalid_response"));
        return;
      }
      // The change succeeded and the returned token is signed as a normal
      // account, but the BE echoes back the *stale* user object (update_progress
      // still flagged). Force it to normal so the guards route us into the app
      // instead of bouncing back to this screen.
      storeLogin(
        { ...user, update_progress: ACCOUNT_PROGRESS_NORMAL },
        token,
        refreshToken,
      );
      toast.success(t("auth.change_password_success"));
      navigate(HOME_PATH, { replace: true });
    },
    onError: (err: any) => {
      const serverMsg = err?.response?.data?.errors?.[0]?.message || err?.message;
      setErrorMessage(serverMsg || t("auth.change_password_failed"));
    },
  });

  // Normal accounts (or right after a successful change) never see this page.
  if (!needsPasswordChange) {
    return <Navigate to={HOME_PATH} replace />;
  }

  const onSubmit = (data: FormValues) => {
    mutation.mutate({
      newPassword: data.newPassword,
      confirmedNewPassword: data.confirmedNewPassword,
    });
  };

  const renderToggle = (shown: boolean, toggle: () => void) => (
    <button
      type="button"
      tabIndex={-1}
      onClick={toggle}
      aria-label={
        shown
          ? t("auth.hide_password", "Ẩn mật khẩu")
          : t("auth.show_password", "Hiện mật khẩu")
      }
      className="hover:text-primary-600 dark:hover:text-primary-400 flex size-full items-center justify-center"
    >
      {shown ? (
        <EyeSlashIcon className="size-5" strokeWidth="1" />
      ) : (
        <EyeIcon className="size-5" strokeWidth="1" />
      )}
    </button>
  );

  return (
    <Page title={t("auth.change_password_title")}>
      <main className="min-h-100vh grid w-full grow grid-cols-1 place-items-center">
        <div className="w-full max-w-[26rem] p-4 sm:px-5">
          <div className="text-center">
            <Logo className="mx-auto size-16" />
            <div className="mt-4">
              <h2 className="dark:text-dark-100 text-2xl font-semibold text-gray-600">
                {t("auth.change_password_title")}
              </h2>
              <p className="dark:text-dark-300 text-gray-400">
                {t("auth.change_password_subtitle")}
              </p>
            </div>
          </div>
          <Card className="mt-5 rounded-lg p-5 lg:p-7">
            <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
              <div className="space-y-4">
                <Input
                  label={t("auth.new_password")}
                  placeholder={t("auth.new_password")}
                  type={showNew ? "text" : "password"}
                  prefix={
                    <LockClosedIcon className="size-5" strokeWidth="1" />
                  }
                  suffix={renderToggle(showNew, () => setShowNew((s) => !s))}
                  {...register("newPassword", {
                    required: t("auth.password_required"),
                    validate: (v) =>
                      isStrongPassword(v) || t("auth.password_rule"),
                  })}
                  error={errors?.newPassword?.message}
                />
                <Input
                  label={t("auth.confirm_new_password")}
                  placeholder={t("auth.confirm_new_password")}
                  type={showConfirm ? "text" : "password"}
                  prefix={
                    <LockClosedIcon className="size-5" strokeWidth="1" />
                  }
                  suffix={renderToggle(showConfirm, () =>
                    setShowConfirm((s) => !s),
                  )}
                  {...register("confirmedNewPassword", {
                    required: t("auth.password_required"),
                    validate: (v) =>
                      v === watch("newPassword") ||
                      t("auth.password_not_match"),
                  })}
                  error={errors?.confirmedNewPassword?.message}
                />
              </div>

              <p className="dark:text-dark-300 mt-2 text-xs text-gray-400">
                {t("auth.password_rule")}
              </p>

              <div className="mt-2">
                <InputErrorMsg
                  when={(errorMessage && errorMessage !== "") as boolean}
                >
                  {errorMessage}
                </InputErrorMsg>
              </div>

              <Button
                type="submit"
                className="mt-5 w-full"
                color="primary"
                disabled={mutation.isPending}
              >
                {t("auth.change_password_submit")}
              </Button>
            </form>

            <button
              type="button"
              onClick={handleBackToLogin}
              className="hover:text-primary-600 dark:text-dark-300 mt-4 w-full text-center text-xs text-gray-400"
            >
              {t("auth.back_to_login")}
            </button>
          </Card>
          <div className="mt-6 flex w-full items-center justify-center gap-3">
            <SwitchMode />
            <LanguageSelector />
          </div>
        </div>
      </main>
    </Page>
  );
}
