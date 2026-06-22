import { ENDPOINT } from "@/apis/base/api";
import ApiService from "@/apis/base/Api.service";
import { pickDefined } from "@/utils/object";
import { useAuthStore } from "@/stores/authStore";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface GetUserInfoRequest {
  userId: number;
  courseId?: number;
  semesterId?: number;
}

export interface GetUserInfoPayload {
  userId: number;
  courseId?: number;
  semesterId?: number;
}

export interface VeryfiOtpPayload {
  code: string;
  email: string;
  newPassword: string;
  comfirmPassword: string;
  action: string;
}

export interface ResendOtpPayload {
  email: string;
  action: string;
}
export interface UserRoles {
  admin: boolean;
  exam_approver: boolean;
  exam_uploader: boolean;
  school: boolean;
  student: boolean;
  teacher: boolean;
  super_admin: boolean;
}

export type UserRolesString =
  | "admin_pgd"
  | "parent"
  | "teacher"
  | "student"
  | "school";

export interface VerifyEmailPayload {
  email: string;
}

export interface ChangePasswordPayload {
  password: string;
  newPassword: string;
  comfirmPassword: string;
}

export interface RequiredChangePasswordPayload {
  newPassword: string;
  confirmedNewPassword: string;
}

export interface LoginByGooglePayload {
  token: string;
}

export interface School {
  id: number;
  user_id: number;
  school_id: number;
  is_admin_school: boolean;
  created_at: string; // ISO8601 Date String
  updated_at: string; // ISO8601 Date String
  name: string;
  type: number;
  code: string;
  pgd_id: number;
}

export interface User {
  id: number;
  username: string;
  password: string;
  roles: UserRoles;
  roles_type: number;
  is_two_factor_enabled: boolean;
  client_id: string;
  is_active: boolean;
  fullname: string;
  cell_phone: string;
  email: string;
  address: string;
  gender: string;
  group_id: number;
  country_id: number;
  province_id: number;
  district_id: number;
  ward_id: number;
  birthday: string; // ISO8601 Date String
  cccd_number: string;
  issue_date: string | null; // ISO8601 Date String or null
  expiration_date: string | null; // ISO8601 Date String or null
  issue_place: string;
  account_status: string;
  marital_status: number;
  refer_id: number;
  social_id: string;
  social_data: any; // Unknown structure
  is_encrypted: boolean;
  update_progress: number;
  created: string; // ISO8601 Date String
  updated: string; // ISO8601 Date String
  ethnic_id: number;
  religion_id: number;
  description: string;
  last_logged_at: string | null; // ISO8601 Date String or null
  occupation: string;
  ma_bgd: string;
  subject_name: string;
  schools_id: number | null;
  schools?: School[];
  class: any | null; // Unknown structure
  teacher_record: any | null; // Unknown structure
  student_record: any | null; // Unknown structure
  parents: any | null; // Unknown structure
  subject_id: number;
  province_name: string;
  district_name: string;
  ward_name: string;
  country_name: string;
  is_otp_verified: boolean;
  avatar: string;
}

export interface GetUserResponse {
  data: {
    user: User;
  };
}

export interface LoginResponse {
  data: {
    access_token: string;
    refresh_token?: string;
    user: User;
  };
}

export interface RefreshTokenPayload {
  refresh_token: string;
}

export interface RefreshResponse {
  data: {
    access_token: string;
    refresh_token: string;
  };
}

export interface RegisterResponse {
  data: {
    token: string;
    user: User;
    is_otp_verified: boolean;
  };
}

export interface reSendOtpResponse {
  data: {
    otp: any;
    status: string;
  };
}

export interface StatusResponse {
  status: string;
}

export interface ChangeResponse {
  access_token: string;
  refresh_token?: string;
  user: User;
}

const AuthApi = {
  login: (payload: LoginRequest) => {
    const options = {
      method: "POST",
      body: JSON.stringify({
        username: payload.username,
        password: payload.password,
      }),
    };

    const url = `${ENDPOINT.V3}/login`;
    return ApiService.fetchJSONNoToken<LoginResponse>(
      url,
      options,
      undefined,
      false,
    );
  },

  getUserInfo: (params: GetUserInfoRequest) => {
    const options = {
      method: "GET",
    };

    const queryParams = pickDefined({
      user_id: params.userId,
      academic_year_id: params.courseId,
      semester_id: params.semesterId,
    });

    const url = `${ENDPOINT.V3}/user_infos`;
    return ApiService.axiosRequest<GetUserResponse>(url, options, queryParams);
  },

  verifyOtp: (payload: VeryfiOtpPayload) => {
    const options = {
      method: "POST",
      body: JSON.stringify(payload),
    };

    const url = `${ENDPOINT.V3}/verify_otp`;
    return ApiService.fetchJSONNoToken<LoginResponse>(
      url,
      options,
      undefined,
      false,
    );
  },

  reSendOtp: (payload: ResendOtpPayload) => {
    const options = {
      method: "POST",
      body: JSON.stringify(payload),
    };

    const url = `${ENDPOINT.V3}/resend_otp`;
    return ApiService.fetchJSONNoToken<LoginResponse>(
      url,
      options,
      undefined,
      false,
    );
  },

  verifyEmail: (payload: VerifyEmailPayload) => {
    const options = {
      method: "POST",
      body: JSON.stringify(payload),
    };

    const url = `${ENDPOINT.V3}/forgot_password`;
    return ApiService.fetchJSONNoToken<StatusResponse>(
      url,
      options,
      undefined,
      false,
    );
  },

  logout: () => {
    const options = {
      method: "GET",
    };
    const url = `${ENDPOINT.V3}/logout`;
    // Best-effort revoke: pass the stored refresh token so the BE invalidates
    // it server-side. Suppress error toasts — logout must never block on this.
    const refreshToken = useAuthStore.getState().refreshToken;
    const params = refreshToken ? { refresh_token: refreshToken } : undefined;
    return ApiService.fetchJSONNoToken<StatusResponse>(
      url,
      options,
      params,
      false,
    );
  },

  // Exchange the stored refresh token for a fresh access token (BE rotates the
  // refresh token on every successful call). PUBLIC endpoint — must NOT go
  // through the access-token-gated axios path, so it uses the raw no-token
  // fetch like login does.
  refreshToken: (payload: RefreshTokenPayload) => {
    const options = {
      method: "POST",
      body: JSON.stringify({ refresh_token: payload.refresh_token }),
    };
    const url = `${ENDPOINT.V3}/refresh_token`;
    return ApiService.fetchJSONNoToken<RefreshResponse>(
      url,
      options,
      undefined,
      false,
    );
  },

  changePassword: (payload: ChangePasswordPayload) => {
    const options = {
      method: "POST",
      data: JSON.stringify(payload),
    };
    const url = `${ENDPOINT.V3}/change_password`;
    return ApiService.axiosRequest<ChangeResponse>(url, options, undefined);
  },

  // Forced first-login password change. Unlike `changePassword`, it does NOT
  // require the current password — the BE only needs the new one + confirmation
  // and clears the account's update_progress flag, returning a fresh token.
  requiredChangePassword: (payload: RequiredChangePasswordPayload) => {
    const options = {
      method: "POST",
      data: JSON.stringify({
        new_password: payload.newPassword,
        confirmed_new_password: payload.confirmedNewPassword,
      }),
    };
    const url = `${ENDPOINT.V3}/required_change_password`;
    return ApiService.axiosRequest<{ data: ChangeResponse }>(
      url,
      options,
      undefined,
    );
  },

  loginByGoogle: (payload: LoginByGooglePayload) => {
    const options = {
      method: "POST",
      body: JSON.stringify({
        token: payload.token,
      }),
    };

    const url = `${ENDPOINT.V3}/login_google`;
    return ApiService.fetchJSONNoToken<LoginResponse>(
      url,
      options,
      undefined,
      false,
    );
  },

  updateAvatar: (payload: { avatar: string }) => {
    const options = {
      method: "POST",
      body: JSON.stringify(payload),
    };
    const url = `${ENDPOINT.V3}/user/avatar`;
    return ApiService.fetchJSON<{ status: string; message: string }>(
      url,
      options,
      undefined,
    );
  },

  deleteAvatar: () => {
    const options = { method: "DELETE" };
    const url = `${ENDPOINT.V3}/user/avatar`;
    return ApiService.fetchJSON<{ status: string }>(url, options, undefined);
  },

  updateUser: (payload: {
    fullname: string;
    email?: string;
    cell_phone?: string;
    gender?: string;
    district_id?: number;
    schools_id?: number[];
  }) => {
    const body = {
      fullname: payload.fullname,
      email: payload.email || "",
      cell_phone: payload.cell_phone || "",
      gender: payload.gender || "M",
      district_id: payload.district_id || 0,
      schools_id: payload.schools_id || [],
    };
    const options = { method: "PATCH", body: JSON.stringify(body) };
    const url = `${ENDPOINT.V3}/user`;
    return ApiService.fetchJSON<{ data: { user: User } }>(
      url,
      options,
      undefined,
    );
  },

  getPresignedUploadUrl: (filePaths: string[]) => {
    const options = {
      method: "POST",
      body: JSON.stringify({ file_paths: filePaths }),
    };
    const url = `${ENDPOINT.V3}/presigned_upload_url`;
    return ApiService.fetchJSON<{
      data: { presigned_urls: Record<string, string> };
    }>(url, options, undefined);
  },
};

export default AuthApi;

export { AuthApi };
