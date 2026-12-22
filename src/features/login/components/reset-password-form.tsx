import { toastApiError } from "@/shared/errors/toast-api-error";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LifeBuoy,
  LockKeyhole,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PASSWORD_HINT, passwordRules } from "@/shared/password-rules";
import { loginService } from "../services/login.service";
import type { ResetPasswordFields } from "../types";

export function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFields>({
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const location = useLocation();
  const navigate = useNavigate();
  const token = new URLSearchParams(location.search).get("token");
  const tokenValid = !!token && /^[a-f0-9]{64}$/.test(token);

  async function submit(values: ResetPasswordFields) {
    if (!tokenValid || !token) return;
    try {
      await loginService.resetPassword({
        token,
        newPassword: values.newPassword,
      });
      toast.success("Đặt lại mật khẩu thành công. Vui lòng đăng nhập.");
      navigate("/login", { replace: true });
    } catch (error) {
      toastApiError(error);
    }
  }

  return (
    <main className="min-h-screen min-h-dvh bg-[#f7f9f7] text-[#172c2c]">
      <section className="flex min-h-screen min-h-dvh flex-col items-center px-6 pt-8 pb-6 [@media(max-height:650px)]:pt-4 [@media(max-height:650px)]:pb-3">
        <div className="w-full max-w-[1100px]">
          <Link to="/login" className="inline-flex w-fit items-center gap-2.5 text-[21px] leading-none font-[750] tracking-[-0.9px] text-[#143f36] no-underline">
            <span className="grid size-[39px] shrink-0 place-items-center rounded-xl bg-[#176d56] text-white">
              <LifeBuoy size={23} />
            </span>
            <span>
              helpcenter<small className="mt-[5px] block text-[8px] font-[750] tracking-[2px] text-[#6a8e7e]">SUPER ADMIN</small>
            </span>
          </Link>
        </div>
        <div className="m-auto w-full max-w-[420px] py-[30px] [@media(max-height:650px)]:py-[18px]">
          <div className="mb-6 grid size-11 place-items-center rounded-[14px] border border-[#e1f0e6] bg-[#edf7f0] text-[#29835f] [@media(max-height:650px)]:mb-3">
            <LockKeyhole size={22} />
          </div>
          <div>
            <div className="text-[10px] font-extrabold tracking-[1.8px] text-[#4e806c]">KHÔI PHỤC TÀI KHOẢN</div>
            <h2 className="mt-3 mb-2.5 text-[30px] leading-[1.2] font-bold tracking-[-1.2px]">Tạo mật khẩu mới</h2>
            <p className="mb-7 text-sm leading-[1.7] text-[#87948d] [@media(max-height:650px)]:mb-4">Tạo mật khẩu mới để tiếp tục truy cập tài khoản của bạn.</p>
          </div>
          <form onSubmit={handleSubmit(submit)} noValidate>
            <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
              <label className="mb-[9px] block text-xs font-[650] text-[#344c40]" htmlFor="password">Mật khẩu mới</label>
              <div className="relative">
                <Input
                  className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20 pr-[45px]"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Nhập mật khẩu mới"
                  aria-invalid={!!errors.newPassword}
                  aria-describedby={
                    errors.newPassword ? "new-password-error" : "password-hint"
                  }
                  {...register("newPassword", {
                    required: "Vui lòng nhập mật khẩu mới.",
                    ...passwordRules,
                  })}
                />
                <button
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded border-0 bg-transparent p-[5px] text-[#9daea3] focus-visible:outline-2 focus-visible:outline-[#5caa80]"
                  type="button"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p id="password-hint" className="mt-[7px] text-[11px] text-[#899a90]">
                {PASSWORD_HINT}
              </p>
              {errors.newPassword && (
                <p id="new-password-error" className="mt-[7px] text-xs text-[#b42318]" role="alert">
                  {errors.newPassword.message}
                </p>
              )}
            </div>
            <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
              <label className="mb-[9px] block text-xs font-[650] text-[#344c40]" htmlFor="confirm">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <Input
                  className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20 pr-[45px]"
                  id="confirm"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Nhập lại mật khẩu mới"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={
                    errors.confirmPassword
                      ? "confirm-password-error"
                      : undefined
                  }
                  {...register("confirmPassword", {
                    required: "Vui lòng xác nhận mật khẩu mới.",
                    validate: (value) =>
                      value === getValues("newPassword") ||
                      "Mật khẩu xác nhận chưa khớp. Vui lòng thử lại.",
                  })}
                />
                <button
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded border-0 bg-transparent p-[5px] text-[#9daea3] focus-visible:outline-2 focus-visible:outline-[#5caa80]"
                  type="button"
                  aria-label={
                    showConfirm
                      ? "Ẩn mật khẩu xác nhận"
                      : "Hiện mật khẩu xác nhận"
                  }
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p
                  id="confirm-password-error"
                  className="mt-[7px] text-xs text-[#b42318]"
                  role="alert"
                >
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
            {!tokenValid && (
              <p className="mb-4 rounded-lg bg-[#f1f7f3] p-3 text-xs leading-normal text-[#47715a]" role="alert">
                Liên kết đặt lại mật khẩu không hợp lệ. Vui lòng yêu cầu liên
                kết mới.
              </p>
            )}
            <Button
              className="mt-1 h-[46px] w-full rounded-[9px] bg-[#217a58] font-[650] text-white shadow-[0_5px_12px_#217a5824] hover:bg-[#19694b] focus-visible:ring-[#5caa80] [&_svg]:ml-[5px]"
              type="submit"
              disabled={isSubmitting || !tokenValid}
            >
              {isSubmitting ? "Đang đặt lại..." : "Đặt lại mật khẩu"}
              <ArrowRight size={18} />
            </Button>
          </form>
          <Link className="mt-[21px] flex items-center justify-center gap-[7px] text-xs font-[650] text-[#28805d]" to="/login">
            <ArrowLeft size={16} /> Quay lại đăng nhập
          </Link>
        </div>
        <div className="flex justify-between gap-[15px] text-center text-[11px] text-[#91a197]">
          ? {new Date().getFullYear()} Helpcenter ? Super Admin
        </div>
      </section>
    </main>
  );
}
