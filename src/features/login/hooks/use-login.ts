import { toastApiError } from "@/shared/errors/toast-api-error";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { passwordRules } from "@/shared/password-rules";
import type { LoginRequest } from "../types";
import { useNavigate } from "react-router";

export function useLogin() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>({
    defaultValues: { email: "", password: "" },
  });

  async function submit(values: LoginRequest) {
    try {
      const result = await auth.login(values);
      if (result === "allowed") {
        navigate("/admin", { replace: true });
        toast.success("Đăng nhập thành công");
      } else {
        toast.error("Bạn không có quyền truy cập trang quản trị");
      }
    } catch (error) {
      toastApiError(error);
    }
  }

  function togglePassword() {
    setShowPassword(!showPassword);
  }

  const emailField = register("email", {
    required: "Vui lòng nhập email.",
    pattern: {
      value:
        /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/,
      message: "Email không hợp lệ.",
    },
  });
  const passwordField = register("password", {
    required: "Vui lòng nhập mật khẩu.",
    ...passwordRules,
  });

  return {
    showPassword,
    submit: handleSubmit(submit),
    togglePassword,
    emailField,
    passwordField,
    errors,
    isSubmitting,
  };
}
