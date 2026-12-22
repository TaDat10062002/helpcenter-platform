import { toastApiError } from "@/shared/errors/toast-api-error";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/password-input";
import { passwordRules } from "@/shared/password-rules";
import {
  selectClassName,
  userStatusLabel,
  uuidPattern,
} from "../user-utils";
import type { UserFormDialogProps, UserFormFields } from "../types";
import { useAssignableRoles } from "../hooks/use-assignable-roles";
import { TenantSelect } from "./tenant-select";
import { UserDialog } from "./user-dialog";

export function UserFormDialog({
  user,
  onClose,
  onSave,
  onRestore,
  onTenantsLoaded,
}: UserFormDialogProps) {
  const readOnly = user?.status === "DELETED";
  // ADMIN đã xóa vẫn được đổi sang quyền khác.
  const roleEditable = !readOnly || user?.role === "ADMIN";
  const locked = Boolean(user);
  const tenantLabel = user?.tenant_id ?? "";
  const pending = useRef(false);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UserFormFields>({
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
      confirmPassword: "",
      role_id: user?.role_id ?? "",
      tenant_id: user?.tenant_id ?? "",
    },
  });
  const tenantId = useWatch({ control, name: "tenant_id" });
  const roles = useAssignableRoles(roleEditable ? tenantId : "");
  const roleOptions = roles.items.map((role) => ({
    id: role.id,
    label: `${role.name} (${role.code})`,
  }));
  // Giữ role hiện tại của user khi danh sách chưa tải xong hoặc không chứa role đó.
  if (user?.role_id && !roleOptions.some((role) => role.id === user.role_id))
    roleOptions.unshift({ id: user.role_id, label: user.role ?? user.role_id });
  async function submit(fields: UserFormFields) {
    if (pending.current || !roleEditable) return;
    pending.current = true;
    try {
      await onSave(fields);
    } catch (cause: unknown) {
      toastApiError(cause);
    } finally {
      pending.current = false;
    }
  }
  const fieldError = (field: keyof UserFormFields) =>
    errors[field] && (
      <p
        id={`user-${field}-error`}
        role="alert"
        className="mt-1 text-sm text-red-700"
      >
        {errors[field]?.message}
      </p>
    );
  const fieldA11y = (field: keyof UserFormFields) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `user-${field}-error` : undefined,
  });
  return (
    <UserDialog
      title={
        user?.status === "DELETED"
          ? "Chi tiết user đã xóa"
          : user
            ? "Chi tiết user"
            : "Tạo user"
      }
      busy={isSubmitting}
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
        {user && (
          <div className="space-y-1 break-all rounded-lg bg-[#f5f9f6] p-3 text-xs text-[#587267]">
            <p>
              ID: {user.id} · {userStatusLabel(user)}
            </p>
            <p>
              Tạo: {new Date(user.createdAt).toLocaleString("vi-VN")} · Cập
              nhật: {new Date(user.updatedAt).toLocaleString("vi-VN")}
            </p>
          </div>
        )}
        <fieldset
          disabled={isSubmitting}
          className="grid min-w-0 gap-4 sm:grid-cols-2"
        >
          <div className="min-w-0">
            <input
              type="hidden"
              {...register("tenant_id", {
                validate: (value) =>
                  uuidPattern.test(value) || "Vui lòng chọn tenant hợp lệ.",
              })}
            />
            <TenantSelect
              id="user-tenant_id"
              wideDropdown
              loadOnMount={Boolean(user)}
              required
              value={tenantId}
              selectedLabel={tenantLabel}
              disabled={locked || isSubmitting || readOnly}
              error={errors.tenant_id?.message}
              onChange={(id) => {
                if (id !== tenantId) setValue("role_id", "");
                setValue("tenant_id", id, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
              }}
              onTenantsLoaded={onTenantsLoaded}
            />
            {locked && (
              <p className="mt-2 text-xs text-[#587267]">
                Không thể chuyển user sang tenant khác, bất kể role.
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="user-role"
              className="mb-2 block text-sm font-medium"
            >
              Role{roleEditable ? " *" : ""}
            </label>
            <select
              id="user-role"
              className={selectClassName}
              disabled={
                !roleEditable || !tenantId || roles.loading || Boolean(roles.error)
              }
              aria-busy={roles.loading}
              {...register("role_id", {
                validate: (value) =>
                  Boolean(user && !user.role_id) ||
                  Boolean(value) ||
                  "Vui lòng chọn role.",
              })}
              {...fieldA11y("role_id")}
            >
              <option value="" disabled={Boolean(user?.role_id)}>
                {!tenantId
                  ? "Chọn tenant trước"
                  : roles.loading
                    ? "Đang tải role…"
                    : "Chọn role"}
              </option>
              {roleOptions.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.label}
                </option>
              ))}
            </select>
            {roles.error && (
              <div role="alert" className="mt-1 text-sm text-red-700">
                <p>{roles.error}</p>
                <Button type="button" variant="outline" size="sm" onClick={roles.retry}>
                  Thử lại
                </Button>
              </div>
            )}
            {fieldError("role_id")}
          </div>
          <div>
            <label
              htmlFor="user-name"
              className="mb-2 block text-sm font-medium"
            >
              Tên *
            </label>
            <Input
              id="user-name"
              autoFocus
              disabled={readOnly}
              {...register("name", {
                validate: (value) =>
                  Boolean(value.trim()) || "Vui lòng nhập tên.",
              })}
              {...fieldA11y("name")}
            />
            {fieldError("name")}
          </div>
          <fieldset disabled={Boolean(user)} className="min-w-0">
            <label
              htmlFor="user-email"
              className="mb-2 block text-sm font-medium"
            >
              Email *
            </label>
            <Input
              id="user-email"
              type="email"
              autoComplete="off"
              {...register("email", {
                validate: (value) =>
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
                  "Email không hợp lệ.",
              })}
              {...fieldA11y("email")}
            />
            {fieldError("email")}
          </fieldset>
          {!user && (
            <>
              <div>
                <label
                  htmlFor="user-password"
                  className="mb-2 block text-sm font-medium"
                >
                  Mật khẩu * (12–128 ký tự)
                </label>
                <PasswordInput
                  id="user-password"
                  autoComplete="new-password"
                  {...register("password", {
                    ...passwordRules,
                    required: "Vui lòng nhập mật khẩu.",
                    deps: ["confirmPassword"],
                  })}
                  {...fieldA11y("password")}
                />
                {fieldError("password")}
              </div>
              <div>
                <label
                  htmlFor="user-confirmPassword"
                  className="mb-2 block text-sm font-medium"
                >
                  Xác nhận mật khẩu *
                </label>
                <PasswordInput
                  id="user-confirmPassword"
                  autoComplete="new-password"
                  {...register("confirmPassword", {
                    required: "Vui lòng nhập lại mật khẩu.",
                    validate: (value, fields) =>
                      value === fields.password ||
                      "Mật khẩu xác nhận không khớp.",
                  })}
                  {...fieldA11y("confirmPassword")}
                />
                {fieldError("confirmPassword")}
              </div>
            </>
          )}
        </fieldset>
        <div className="flex flex-wrap justify-end gap-2 border-t border-[#dfe9e2] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Đóng
          </Button>
          {user?.status === "DELETED" && (
            <Button
              type="button"
              variant={roleEditable ? "outline" : "default"}
              disabled={isSubmitting}
              onClick={() => onRestore(user)}
            >
              Khôi phục user
            </Button>
          )}
          {roleEditable && (
            <Button
              type="submit"
              disabled={isSubmitting || Boolean(user && !isDirty)}
            >
              {isSubmitting ? "Đang lưu…" : user ? "Lưu thay đổi" : "Tạo user"}
            </Button>
          )}
        </div>
      </form>
    </UserDialog>
  );
}
