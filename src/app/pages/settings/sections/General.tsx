// Import Dependencies
import { PhoneIcon, XMarkIcon } from "@heroicons/react/20/solid";
import { EnvelopeIcon, UserIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { HiPencil } from "react-icons/hi";
import { toast } from "sonner";

// Local Imports
import AuthApi from "@/apis/modules/auth";
import { ENDPOINT } from "@/apis/base/api";
import { SwitchMode } from "@/components/template/SwitchMode";
import { Avatar, Button, Input } from "@/components/ui";
import { useAuthStore } from "@/stores/authStore";
import { getAccessToken } from "@/utils/apiUtils";
import { getAvatarUrl } from "@/utils/userDisplay";

// ----------------------------------------------------------------------

export default function General() {
  const { t } = useTranslation();
  const { user, login } = useAuthStore();

  // Form state — controlled inputs
  const [fullname, setFullname] = useState(user?.fullname ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.cell_phone ?? "");

  // Avatar state
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Loading flags
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Revoke object URL on cleanup to avoid memory leaks
  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  // Sync state if user changes (e.g. after save)
  useEffect(() => {
    if (user) {
      setFullname(user.fullname ?? "");
      setEmail(user.email ?? "");
      setPhone(user.cell_phone ?? "");
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Revoke previous preview URL
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));

    // Reset input so the same file can be re-selected if needed
    e.target.value = "";
  };

  const handleRemoveAvatar = () => {
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const handleCancel = () => {
    handleRemoveAvatar();
    setFullname(user?.fullname ?? "");
    setEmail(user?.email ?? "");
    setPhone(user?.cell_phone ?? "");
  };

  const handleSave = async () => {
    if (!user) return;
    if (!fullname.trim()) {
      toast.error("Họ và tên không được để trống");
      return;
    }

    setIsSaving(true);
    let newAvatarKey: string | undefined;

    try {
      // ── a. Upload avatar via BE proxy (no CORS issue) ───────────────
      if (avatarFile) {
        setIsUploadingAvatar(true);
        try {
          const formData = new FormData();
          formData.append("avatar", avatarFile);

          const token = getAccessToken();
          const uploadUrl = `${ENDPOINT.V3}/user/avatar/upload`;
          const resp = await fetch(uploadUrl, {
            method: "POST",
            headers: token ? { Authorization: token } : {},
            body: formData,
          });

          if (!resp.ok) {
            let errMsg = `Tải ảnh lên thất bại (${resp.status})`;
            try {
              const errBody = await resp.json();
              errMsg = errBody?.errors?.[0]?.message || errMsg;
            } catch { /* ignore */ }
            toast.error(errMsg);
            setIsSaving(false);
            setIsUploadingAvatar(false);
            return;
          }

          const uploadResult = await resp.json();
          newAvatarKey =
            uploadResult?.data?.avatar_key ??
            uploadResult?.avatar_key ??
            uploadResult?.data?.message;
        } finally {
          setIsUploadingAvatar(false);
        }
      }

      // ── b. Update user profile ────────────────────────────────────────
      const updateResp = await AuthApi.updateUser({
        fullname: fullname.trim(),
        email: email.trim(),
        cell_phone: phone.trim(),
        gender: user.gender || "M",
        district_id: user.district_id || 0,
        schools_id: user.schools?.map((s) => s.school_id) ?? [],
      });

      // ── c. Persist changes into the auth store ────────────────────────
      const updatedUser = updateResp?.data?.user ?? {
        ...user,
        fullname: fullname.trim(),
        email: email.trim(),
        cell_phone: phone.trim(),
      };

      if (newAvatarKey !== undefined) {
        updatedUser.avatar = newAvatarKey;
      }

      const currentToken = getAccessToken();
      login(updatedUser, currentToken ?? undefined);

      // Clear selected file now that it is persisted
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
      setAvatarFile(null);
      setAvatarPreview(null);

      toast.success("Cập nhật thành công");
    } catch {
      // Errors already toasted by ApiService; nothing extra needed here
    } finally {
      setIsSaving(false);
    }
  };

  const currentAvatarSrc = avatarPreview ?? getAvatarUrl(user) ?? "/images/200x200.png";

  return (
    <div className="w-full max-w-3xl 2xl:max-w-5xl">
      <h5 className="dark:text-dark-50 text-lg font-medium text-gray-800">
        {t("settings_page.general.title")}
      </h5>
      <p className="dark:text-dark-200 mt-0.5 text-sm text-balance text-gray-500">
        {t("settings_page.general.subtitle")}
      </p>
      <div className="dark:bg-dark-500 my-5 h-px bg-gray-200" />

      {/* Avatar */}
      <div className="mt-4 flex flex-col space-y-1.5">
        <span className="dark:text-dark-100 text-base font-medium text-gray-800">
          {t("settings_page.general.avatar")}
        </span>
        <Avatar
          size={20}
          src={currentAvatarSrc}
          classNames={{
            root: "ring-primary-600 dark:ring-primary-500 dark:ring-offset-dark-700 rounded-xl ring-offset-[3px] ring-offset-white transition-all hover:ring-3",
            display: "rounded-xl",
          }}
          indicator={
            <div className="dark:bg-dark-700 absolute right-0 bottom-0 -m-1 flex items-center justify-center rounded-full bg-white">
              {avatarFile ? (
                <Button
                  onClick={handleRemoveAvatar}
                  isIcon
                  className="size-6 rounded-full"
                  disabled={isSaving}
                >
                  <XMarkIcon className="size-4" />
                </Button>
              ) : (
                <Button
                  isIcon
                  className="size-6 rounded-full"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSaving}
                >
                  <HiPencil className="size-3.5" />
                </Button>
              )}
            </div>
          }
        />
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Form fields */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 [&_.prefix]:pointer-events-none">
        <Input
          placeholder={t("settings_page.general.username")}
          label={t("settings_page.general.username")}
          className="rounded-xl"
          prefix={<UserIcon className="size-4.5" />}
          value={user?.username ?? ""}
          readOnly
          disabled
        />
        <Input
          placeholder={t("settings_page.general.full_name")}
          label={t("settings_page.general.full_name")}
          className="rounded-xl"
          prefix={<UserIcon className="size-4.5" />}
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
          disabled={isSaving}
        />
        <Input
          placeholder={t("settings_page.general.email")}
          label={t("settings_page.general.email")}
          className="rounded-xl"
          prefix={<EnvelopeIcon className="size-4.5" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isSaving}
        />
        <Input
          placeholder={t("settings_page.general.phone")}
          label={t("settings_page.general.phone")}
          className="rounded-xl"
          prefix={<PhoneIcon className="size-4.5" />}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={isSaving}
        />
      </div>

      <div className="dark:bg-dark-500 my-5 h-px bg-gray-200" />

      {/* Theme section — unchanged */}
      <h5 className="dark:text-dark-50 text-lg font-medium text-gray-800">
        {t("settings_page.theme.title")}
      </h5>
      <p className="dark:text-dark-200 mt-0.5 text-sm text-balance text-gray-500">
        {t("settings_page.theme.subtitle")}
      </p>
      <SwitchMode />

      {/* Actions */}
      <div className="mt-8 flex justify-end space-x-3">
        <Button
          className="min-w-[7rem]"
          onClick={handleCancel}
          disabled={isSaving}
        >
          {t("settings_page.general.cancel")}
        </Button>
        <Button
          className="min-w-[7rem]"
          color="primary"
          onClick={handleSave}
          disabled={isSaving || isUploadingAvatar}
        >
          {isSaving
            ? isUploadingAvatar
              ? "Đang tải ảnh..."
              : "Đang lưu..."
            : t("settings_page.general.save")}
        </Button>
      </div>
    </div>
  );
}
