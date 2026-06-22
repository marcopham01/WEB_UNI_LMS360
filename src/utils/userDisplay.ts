import type { User } from "@/apis/modules/auth";

export function getUserDisplayName(user?: Partial<User> | null): string {
  if (!user) return "";
  const name =
    user.fullname?.trim() || user.username?.trim() || user.email?.trim();
  return name || "";
}

export function getUserDisplayRole(user?: Partial<User> | null): string {
  if (!user) return "";
  const roles = user.roles || ({} as any);
  if (roles.student) return "Student";
  if (roles.teacher) return "Teacher";
  if (roles.school) return "School";
  if (roles.admin) return "Admin";
  if (roles.exam_approver) return "Approver";
  if (roles.exam_uploader) return "Uploader";
  return "";
}

export function getUserInitials(user?: Partial<User> | null): string {
  const display = getUserDisplayName(user);
  const chars = display
    .split(/\s+/)
    .filter(Boolean)
    .map((s) => s[0]?.toUpperCase())
    .slice(0, 2)
    .join("");
  return chars || "";
}

export function getAvatarUrl(user?: Partial<User> | null): string | null {
  const raw = user?.avatar?.trim();
  if (!raw) return null;
  // Accept absolute URLs and relative paths
  if (/^https?:\/\//i.test(raw)) return raw;
  // Fallback: prefix with leading slash
  return raw.startsWith("/") ? raw : `/${raw}`;
}
