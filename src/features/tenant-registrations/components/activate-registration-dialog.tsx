import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import { toastApiError } from "@/shared/errors/toast-api-error";
import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tenantRegistrationsService } from "../services/tenant-registrations.service";
import type {
  ActivatedRegistration,
  ActivateRegistrationPayload,
  TenantRegistration,
} from "../types";

interface Props {
  registration: TenantRegistration;
  onActivated: () => void;
  onClose: () => void;
}

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString("vi-VN") : "Không áp dụng";

export function ActivateRegistrationDialog({
  registration,
  onActivated,
  onClose,
}: Props) {
  const requiresDates = registration.package.code === "HC_PRO";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const requestRef = useRef(false);
  const [startedAt, setStartedAt] = useState("");
  const [endedAt, setEndedAt] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ActivatedRegistration | null>(null);

  useLayoutEffect(() => {
    if (dialogRef.current && !dialogRef.current.open)
      dialogRef.current.showModal();
  }, []);

  async function activate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestRef.current) return;
    let payload: ActivateRegistrationPayload = {};
    if (requiresDates) {
      // Gắn giờ lúc bấm xác nhận vào cả hai ngày được chọn.
      const time = new Date().toTimeString().slice(0, 8);
      const start = new Date(`${startedAt}T${time}`);
      const end = new Date(`${endedAt}T${time}`);
      if (
        !startedAt ||
        !endedAt ||
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        start >= end
      ) {
        setError(
          "Vui lòng chọn hai ngày hợp lệ. Ngày kết thúc phải sau ngày bắt đầu.",
        );
        return;
      }
      payload = { startedAt: start.toISOString(), endedAt: end.toISOString() };
    }
    requestRef.current = true;
    setSubmitting(true);
    setError("");
    try {
      const activated = await tenantRegistrationsService.activate(
        registration.id,
        payload,
      );
      setResult(activated);
      onActivated();
    } catch (cause: unknown) {
      toastApiError(cause);
    } finally {
      requestRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="activate-registration-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border-0 bg-white p-0 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
      onCancel={(event) => {
        if (submitting) event.preventDefault();
      }}
      onClose={() => {
        setResult(null);
        onClose();
      }}
    >
      <ModalErrorToaster />
      <div className="border-b border-[#e9f0eb] bg-[#f5f9f6] px-5 py-4 sm:px-6">
        <h2 id="activate-registration-title" className="text-lg font-bold">
          {result ? "Kích hoạt thành công" : "Kích hoạt đăng ký"}
        </h2>
        <p className="mt-1 break-all text-sm text-[#587267]">
          {registration.tenantEmail} · {registration.package.name}
        </p>
      </div>

      {result ? (
        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div
            role="status"
            className="rounded-xl bg-[#eaf5ee] p-3 text-sm text-[#176746]"
          >
            Đăng ký đã chuyển sang ACTIVE. Hãy lưu thông tin tài khoản trước khi
            đóng cửa sổ này.
          </div>
          <section aria-labelledby="activation-period-title">
            <h3 id="activation-period-title" className="font-semibold">
              Đăng ký
            </h3>
            <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[#587267]">ID</dt>
                <dd className="break-all">{result.registration.id}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Tenant ID</dt>
                <dd className="break-all">{result.registration.tenantId}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Tenant</dt>
                <dd className="break-all">{result.registration.tenantEmail}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Gói</dt>
                <dd>
                  {result.registration.package.code} ·{" "}
                  {result.registration.package.name}
                </dd>
              </div>
              <div>
                <dt className="text-[#587267]">Gói ID</dt>
                <dd className="break-all">{result.registration.packageId}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Số người dùng tối đa</dt>
                <dd>{result.registration.package.maxUsers}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#587267]">Mô tả gói</dt>
                <dd>
                  {result.registration.package.description || "Không có mô tả"}
                </dd>
              </div>
              <div>
                <dt className="text-[#587267]">Trạng thái</dt>
                <dd>{result.registration.status}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Bắt đầu</dt>
                <dd>{formatDate(result.registration.startedAt)}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Kết thúc</dt>
                <dd>{formatDate(result.registration.endedAt)}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Tạo lúc</dt>
                <dd>{formatDate(result.registration.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Cập nhật</dt>
                <dd>{formatDate(result.registration.updatedAt)}</dd>
              </div>
            </dl>
          </section>
          <section
            aria-labelledby="activation-admin-title"
            className="rounded-xl border border-[#dfe9e2] p-4"
          >
            <h3 id="activation-admin-title" className="font-semibold">
              Tài khoản ADMIN
            </h3>
            <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[#587267]">ID</dt>
                <dd className="break-all">{result.admin.id}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Tên</dt>
                <dd>{result.admin.name}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Email</dt>
                <dd className="break-all">{result.admin.email}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Tenant ID</dt>
                <dd className="break-all">{result.admin.tenantId}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Vai trò</dt>
                <dd>{result.admin.role}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Trạng thái</dt>
                <dd>{result.admin.status}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Tạo lúc</dt>
                <dd>{formatDate(result.admin.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[#587267]">Cập nhật</dt>
                <dd>{formatDate(result.admin.updatedAt)}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#587267]">Mật khẩu ban đầu</dt>
                <dd className="mt-1 rounded-lg bg-[#f5f9f6] px-3 py-2 font-mono text-base font-bold">
                  {result.admin.initialPassword}
                </dd>
              </div>
            </dl>
          </section>
          <section aria-labelledby="activation-permissions-title">
            <h3 id="activation-permissions-title" className="font-semibold">
              Quyền tenant ({result.permissions.length})
            </h3>
            {result.permissions.length ? (
              <ul className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-[#dfe9e2] p-3 text-sm">
                {result.permissions.map((permission) => (
                  <li
                    key={permission.code}
                    className="border-b border-[#e9f0eb] py-2 last:border-0"
                  >
                    <span className="font-mono text-xs">{permission.code}</span>{" "}
                    · {permission.name}
                    <p className="text-xs text-[#587267]">
                      {permission.groupCode} · Thứ tự {permission.displayOrder}{" "}
                      · {permission.description}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[#587267]">
                Gói này không có quyền.
              </p>
            )}
          </section>
          <div className="flex justify-end border-t border-[#e9f0eb] pt-4">
            <Button type="button" onClick={() => dialogRef.current?.close()}>
              Đóng
            </Button>
          </div>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={activate}
          className="space-y-4 px-5 py-5 sm:px-6"
        >
          {registration.package.code === "HC_FREE" && (
            <section
              aria-labelledby="free-activation-summary-title"
              className="rounded-xl border border-[#dfe9e2] bg-[#f5f9f6] p-4 sm:p-5"
            >
              <h3 id="free-activation-summary-title" className="font-semibold">
                Xác nhận kích hoạt gói Free
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#587267]">
                Gói Free không yêu cầu chọn ngày bắt đầu hoặc kết thúc. Bạn có
                thể kích hoạt ngay cho tenant này.
              </p>
              <dl className="mt-4 grid gap-3 border-t border-[#dfe9e2] pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[#587267]">Gói đăng ký</dt>
                  <dd className="mt-1 break-words font-semibold">
                    {registration.package.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#587267]">Số người dùng tối đa</dt>
                  <dd className="mt-1 font-semibold">
                    {registration.package.maxUsers}
                  </dd>
                </div>
                {registration.package.description && (
                  <div className="sm:col-span-2">
                    <dt className="text-[#587267]">Mô tả</dt>
                    <dd className="mt-1 break-words leading-6">
                      {registration.package.description}
                    </dd>
                  </div>
                )}
              </dl>
              <p className="mt-4 text-sm leading-6 text-[#587267]">
                Sau khi kích hoạt, hệ thống sẽ tạo tài khoản ADMIN và cấp các
                quyền theo gói. Thông tin tài khoản sẽ hiển thị ở bước tiếp
                theo.
              </p>
            </section>
          )}
          {requiresDates && (
            <>
              <div>
                <label
                  htmlFor="registration-started-at"
                  className="mb-1 block text-sm font-semibold"
                >
                  Ngày bắt đầu
                </label>
                <Input
                  id="registration-started-at"
                  type="date"
                  required
                  value={startedAt}
                  disabled={submitting}
                  onChange={(event) => {
                    setStartedAt(event.target.value);
                    setError("");
                  }}
                  aria-invalid={Boolean(error)}
                />
              </div>
              <div>
                <label
                  htmlFor="registration-ended-at"
                  className="mb-1 block text-sm font-semibold"
                >
                  Ngày kết thúc
                </label>
                <Input
                  id="registration-ended-at"
                  type="date"
                  required
                  value={endedAt}
                  disabled={submitting}
                  onChange={(event) => {
                    setEndedAt(event.target.value);
                    setError("");
                  }}
                  aria-invalid={Boolean(error)}
                />
              </div>
              <p className="text-xs text-[#587267]">
                Chỉ chọn ngày. Giờ được lấy tại lúc bạn bấm Kích hoạt, theo múi
                giờ trên thiết bị.
              </p>
            </>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#f1cfca] bg-[#fff4f2] p-3 text-sm text-[#9c2419]"
            >
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 border-t border-[#e9f0eb] pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => dialogRef.current?.close()}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-[#217a58] text-white hover:bg-[#176746]"
            >
              {submitting ? "Đang kích hoạt..." : "Kích hoạt"}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
