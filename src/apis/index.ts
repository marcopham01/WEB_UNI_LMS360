export { default as AuthApi } from "./modules/auth";
export { default as CourseApi } from "./modules/course";
export { default as FacultiesApi } from "./modules/faculties";
export { default as SchoolsApi } from "./modules/schools";

export * from "./types";

export type {
  GetUserInfoPayload,
  LoginRequest,
  VerifyEmailPayload,
  ChangePasswordPayload,
  LoginResponse,
  GetUserResponse,
  RegisterResponse,
  StatusResponse,
  ChangeResponse,
  School,
  User,
  UserRoles,
} from "./modules/auth";

export type { Lecturer } from "./modules/lecturers";
export type { Student } from "./modules/students";
export type {
  School as TenantSchool,
  SchoolStatus,
  SchoolsParams,
  CreateSchoolBody,
  UpdateSchoolBody,
} from "./modules/schools";
