// Import Dependencies
import React from "react";
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";

// Local Imports
import { useMutation } from "@tanstack/react-query";
import { AuthFormValues, schema } from "./schema";
import Logo from "@/assets/appLogo.svg?react";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { SwitchMode } from "@/components/template/SwitchMode";
import { Button, Card, Input, InputErrorMsg } from "@/components/ui";
import { AuthApi } from "@/apis/modules/auth";
import { useAuthStore } from "@/stores/authStore";
import { Page } from "@/components/shared/Page";

// ----------------------------------------------------------------------

export default function SignIn() {
  const { t } = useTranslation();
  const storeLogin = useAuthStore((s) => s.login);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const loginMutation = useMutation({
    mutationFn: AuthApi.login,
    onMutate: () => {
      setErrorMessage(null);
    },
    onSuccess: (res) => {
      const token = res?.data?.access_token;
      const refreshToken = res?.data?.refresh_token;
      const user = res?.data?.user as any;
      if (!token || !user) {
        setErrorMessage(t("auth.invalid_response"));
        return;
      }
      storeLogin(user, token, refreshToken);
    },
    onError: (err: any) => {
      const serverMsg = err?.errors?.[0]?.message || err?.message;
      setErrorMessage(serverMsg || t("auth.login_failed"));
    },
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = (data: AuthFormValues) => {
    loginMutation.mutate({ username: data.username, password: data.password });
  };

  const handleGoogleSuccess = async (credentialResponse: {
    credential?: string;
  }) => {
    if (!credentialResponse.credential) return;
    setGoogleLoading(true);
    try {
      const res = await AuthApi.loginByGoogle({
        token: credentialResponse.credential,
      });
      const token = res?.data?.access_token;
      const refreshToken = res?.data?.refresh_token;
      const user = res?.data?.user as any;
      if (!token || !user) {
        toast.error(t("auth.invalid_response"));
        return;
      }
      storeLogin(user, token, refreshToken);
    } catch {
      toast.error(t("auth.google_login_failed"));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <Page title="Login">
      <main className="min-h-100vh grid w-full grow grid-cols-1 place-items-center">
        <div className="w-full max-w-[26rem] p-4 sm:px-5">
          <div className="text-center">
            <Logo className="mx-auto size-16" />
            <div className="mt-4">
              <h2 className="dark:text-dark-100 text-2xl font-semibold text-gray-600">
                {t("auth.welcome_back")}
              </h2>
              <p className="dark:text-dark-300 text-gray-400">
                {t("auth.please_sign_in")}
              </p>
            </div>
          </div>
          <Card className="mt-5 rounded-lg p-5 lg:p-7">
            <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
              <div className="space-y-4">
                <Input
                  label={t("auth.username")}
                  placeholder={t("auth.username")}
                  prefix={
                    <EnvelopeIcon
                      className="size-5 transition-colors duration-200"
                      strokeWidth="1"
                    />
                  }
                  {...register("username")}
                  error={errors?.username?.message}
                />
                <Input
                  label={t("auth.password")}
                  placeholder={t("auth.password")}
                  type={showPassword ? "text" : "password"}
                  prefix={
                    <LockClosedIcon
                      className="size-5 transition-colors duration-200"
                      strokeWidth="1"
                    />
                  }
                  suffix={
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={
                        showPassword
                          ? t("auth.hide_password", "Ẩn mật khẩu")
                          : t("auth.show_password", "Hiện mật khẩu")
                      }
                      className="hover:text-primary-600 dark:hover:text-primary-400 flex size-full items-center justify-center"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="size-5" strokeWidth="1" />
                      ) : (
                        <EyeIcon className="size-5" strokeWidth="1" />
                      )}
                    </button>
                  }
                  {...register("password")}
                  error={errors?.password?.message}
                />
              </div>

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
                disabled={loginMutation.isPending}
              >
                {t("auth.login")}
              </Button>
            </form>

            <div className="mt-4 flex items-center gap-3">
              <div className="dark:bg-dark-500 h-px flex-1 bg-gray-200" />
              <span className="dark:text-dark-300 text-xs font-medium text-gray-400">
                {t("auth.or")}
              </span>
              <div className="dark:bg-dark-500 h-px flex-1 bg-gray-200" />
            </div>

            <div
              className={`mt-4 flex justify-center ${googleLoading ? "pointer-events-none opacity-60" : ""}`}
            >
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => {
                  toast.error(t("auth.google_login_failed"));
                }}
                text="signin_with"
                theme="outline"
                shape="rectangular"
                width="360"
              />
            </div>
          </Card>
          <div className="mt-6 flex w-full items-center justify-center gap-3">
            <SwitchMode />
            <LanguageSelector />
          </div>
          <div className="dark:text-dark-300 mt-8 flex justify-center text-xs text-gray-400">
            <a href="##">Copyright ©2021</a>
            <div className="dark:bg-dark-500 mx-2.5 my-0.5 w-px bg-gray-200"></div>
            <a href="##">Bach Khoa Technology</a>
          </div>
        </div>
      </main>
    </Page>
  );
}
