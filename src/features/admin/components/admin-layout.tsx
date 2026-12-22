import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import { toastApiError } from "@/shared/errors/toast-api-error";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  ClipboardList,
  LifeBuoy,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  UsersRound,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/password-input";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { AuthLoading } from "@/features/auth/components/auth-loading";
import { useAuthLoadingDelay } from "@/features/auth/hooks/use-auth-loading-delay";
import { getPasswordError, PASSWORD_HINT } from "@/shared/password-rules";

export function AdminLayout() {
  const { user, updateName, updatePassword, logout: signOut } = useAuth();
  const showLoading = useAuthLoadingDelay(user === undefined);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [panel, setPanel] = useState<"name" | "password" | null>(null);
  const [name, setName] = useState(user?.name ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (panel) dialogRef.current?.showModal();
  }, [panel]);

  function openPanel(next: "name" | "password") {
    setFormError("");
    setName(user?.name ?? "");
    setCurrentPassword("");
    setNewPassword("");
    setPanel(next);
  }
  async function saveName(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setFormError("Vui lòng nhập tên.");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      await updateName(name.trim());
      setPanel(null);
      toast.success("Đã cập nhật tên.");
    } catch (error) {
      toastApiError(error);
    } finally {
      setBusy(false);
    }
  }
  async function savePassword(event: React.FormEvent) {
    event.preventDefault();
    const invalid = currentPassword
      ? getPasswordError(newPassword)
      : "Vui lòng nhập mật khẩu hiện tại.";
    if (invalid) {
      setFormError(invalid);
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      await updatePassword(currentPassword, newPassword);
      toast.success("Đổi mật khẩu thành công. Vui lòng đăng nhập lại.");
      navigate("/login", { replace: true });
    } catch (error) {
      toastApiError(error);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    try {
      await signOut();
      navigate("/login", { replace: true });
      toast.success("Đăng xuất thành công");
    } catch (error) {
      toastApiError(error);
    } finally {
      setBusy(false);
    }
  }

  if (showLoading) {
    return (
      <main>
        <AuthLoading />
      </main>
    );
  }

  return (
    <div className="flex min-h-screen min-h-dvh flex-col bg-[#f6f8f6] text-[#173c32] md:flex-row">
      {sidebarOpen && (
        <aside
          id="admin-sidebar"
          className="border-b border-[#dce9df] bg-white p-5 md:min-h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r"
        >
          <Link
            to="/admin"
            className="inline-flex w-fit items-center gap-2.5 text-[21px] leading-none font-[750] tracking-[-0.9px] text-[#143f36] no-underline"
          >
            <span className="grid size-[39px] shrink-0 place-items-center rounded-xl bg-[#176d56] text-white">
              <LifeBuoy size={22} />
            </span>
            <span>
              helpcenter
              <small className="mt-[5px] block text-[8px] font-[750] tracking-[2px] text-[#6a8e7e]">
                SUPER ADMIN
              </small>
            </span>
          </Link>
          <p className="mt-10 mb-3 text-[10px] font-bold tracking-[.16em] text-[#8ba296]">
            QUẢN TRỊ
          </p>
          <NavLink
            to="/packages"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#217a58] ${
                isActive
                  ? "bg-[#e8f4ec] text-[#217a58]"
                  : "text-[#71887c] hover:bg-[#f1f7f3]"
              }`
            }
          >
            <Package size={18} />
            Quản lý gói
          </NavLink>
          <NavLink
            to="/tenants"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#217a58] ${
                isActive
                  ? "bg-[#e8f4ec] text-[#217a58]"
                  : "text-[#71887c] hover:bg-[#f1f7f3]"
              }`
            }
          >
            <UsersRound size={18} />
            Quản lý tenant
          </NavLink>
          <NavLink
            to="/tenant-registrations"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#217a58] ${
                isActive
                  ? "bg-[#e8f4ec] text-[#217a58]"
                  : "text-[#71887c] hover:bg-[#f1f7f3]"
              }`
            }
          >
            <ClipboardList size={18} aria-hidden="true" />
            Quản lý gói thuê
          </NavLink>
          <NavLink
            to="/users"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#217a58] ${isActive ? "bg-[#e8f4ec] text-[#217a58]" : "text-[#71887c] hover:bg-[#f1f7f3]"}`
            }
          >
            <UserRound size={18} aria-hidden="true" />
            Quản lý user
          </NavLink>
          <NavLink
            to="/roles"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#217a58] ${isActive ? "bg-[#e8f4ec] text-[#217a58]" : "text-[#71887c] hover:bg-[#f1f7f3]"}`
            }
          >
            <ShieldCheck size={18} aria-hidden="true" />
            Quản lý role
          </NavLink>
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-18 shrink-0 items-center justify-between border-b border-[#dce9df] bg-white px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              aria-label={sidebarOpen ? "Đóng thanh bên" : "Mở thanh bên"}
              aria-expanded={sidebarOpen}
              aria-controls="admin-sidebar"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={18} />
            </Button>
            {location.pathname === "/packages" && (
              <h1
                id="packages-title"
                className="truncate text-lg font-bold tracking-tight text-[#173c32]"
              >
                Quản lý gói
              </h1>
            )}
            {location.pathname === "/tenants" && (
              <h1
                id="tenants-title"
                className="truncate text-lg font-bold tracking-tight text-[#173c32]"
              >
                Quản lý tenant
              </h1>
            )}
            {location.pathname === "/tenant-registrations" && (
              <h1
                id="tenant-registrations-title"
                className="truncate text-lg font-bold tracking-tight text-[#173c32]"
              >
                Quản lý gói
              </h1>
            )}
            {location.pathname === "/roles" && (
              <h1 id="roles-title" className="truncate text-lg font-bold tracking-tight text-[#173c32]">
                Quản lý role
              </h1>
            )}
            {location.pathname === "/users" && (
              <h1
                id="users-title"
                className="truncate text-lg font-bold tracking-tight text-[#173c32]"
              >
                Quản lý user
              </h1>
            )}
          </div>
          {user?.role === "SUPERADMIN" && (
            <details className="relative">
              <summary
                aria-label="Menu tài khoản"
                className="flex cursor-pointer list-none items-center gap-2 rounded-lg p-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#217a58]"
              >
                <span className="grid size-9 place-items-center rounded-full bg-[#e8f4ec] text-[#217a58]">
                  <UserRound size={19} />
                </span>
                <span className="hidden sm:block">
                  {user?.name || user?.email}
                </span>
              </summary>
              <div className="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-[#e0ebe3] bg-white p-2 shadow-lg">
                <div className="border-b border-[#edf2ee] px-3 py-2">
                  <p className="truncate text-sm font-semibold">
                    {user?.name || "Quản trị viên"}
                  </p>
                  <p className="truncate text-xs text-[#7d9185]">
                    {user?.email}
                  </p>
                </div>
                <button
                  type="button"
                  className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-[#f1f7f3] focus-visible:outline-2"
                  onClick={() => openPanel("name")}
                >
                  Cập nhật tên
                </button>
                <button
                  type="button"
                  className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-[#f1f7f3] focus-visible:outline-2"
                  onClick={() => openPanel("password")}
                >
                  Đổi mật khẩu
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-[#a42e28] hover:bg-red-50 focus-visible:outline-2 disabled:opacity-50"
                  onClick={() => void logout()}
                >
                  <LogOut size={16} />
                  Đăng xuất
                </button>
              </div>
            </details>
          )}
        </header>
        <main className="flex w-full max-w-full flex-1 flex-col p-5 w-full md:p-8">
          <Outlet />
        </main>
      </div>
      {panel && (
        <dialog
          ref={dialogRef}
          aria-labelledby="account-title"
          className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-xl backdrop:bg-black/35"
          onCancel={(event) => {
            if (busy) event.preventDefault();
          }}
          onClose={() => setPanel(null)}
        >
      <ModalErrorToaster />
          <div className="mb-6 flex items-center justify-between">
            <h2 id="account-title" className="text-xl font-bold">
              {panel === "name" ? "Cập nhật tên" : "Đổi mật khẩu"}
            </h2>
            <Button
              variant="outline"
              size="sm"
              aria-label="Đóng"
              disabled={busy}
              onClick={() => setPanel(null)}
            >
              <X size={16} />
            </Button>
          </div>
          <form onSubmit={panel === "name" ? saveName : savePassword}>
            {panel === "name" ? (
              <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
                <label
                  className="mb-[9px] block text-xs font-[650] text-[#344c40]"
                  htmlFor="admin-name"
                >
                  Tên hiển thị
                </label>
                <Input
                  className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20"
                  id="admin-name"
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
            ) : (
              <>
                <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
                  <label
                    className="mb-[9px] block text-xs font-[650] text-[#344c40]"
                    htmlFor="current-password"
                  >
                    Mật khẩu hiện tại
                  </label>
                  <PasswordInput
                    className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20"
                    id="current-password"
                    autoFocus
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                  />
                </div>
                <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
                  <label
                    className="mb-[9px] block text-xs font-[650] text-[#344c40]"
                    htmlFor="new-password"
                  >
                    Mật khẩu mới
                  </label>
                  <PasswordInput
                    className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20"
                    id="new-password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                  <p className="mt-[7px] text-[11px] text-[#899a90]">
                    {PASSWORD_HINT}
                  </p>
                </div>
              </>
            )}
            {formError && (
              <p role="alert" className="mt-[7px] text-xs text-[#b42318] mb-4">
                {formError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setPanel(null)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
