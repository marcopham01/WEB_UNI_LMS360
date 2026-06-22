import * as Yup from "yup";

export interface AuthFormValues {
  username: string;
  password: string;
}

export const schema = Yup.object().shape({
  username: Yup.string().trim().required("Tên đăng nhập không được để trống"),
  password: Yup.string().trim().required("Mật khẩu không được để trống"),
});
