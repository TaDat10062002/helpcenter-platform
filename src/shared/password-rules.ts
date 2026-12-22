// Quy tắc mật khẩu dùng chung cho mọi form, khớp với DTO của backend.
export const PASSWORD_LENGTH_MESSAGE = "Mật khẩu phải từ 12 đến 128 ký tự.";
export const PASSWORD_HINT =
  "Từ 12 đến 128 ký tự, có chữ thường, chữ hoa và ký tự đặc biệt.";

const lower = (v: string) => /[a-z]/.test(v) || "Mật khẩu phải có chữ thường.";
const upper = (v: string) => /[A-Z]/.test(v) || "Mật khẩu phải có chữ hoa.";
const special = (v: string) =>
  /[^A-Za-z0-9]/.test(v) || "Mật khẩu phải có ký tự đặc biệt.";

// Dùng với register() của React Hook Form; mỗi form tự thêm `required`.
export const passwordRules = {
  minLength: { value: 12, message: PASSWORD_LENGTH_MESSAGE },
  maxLength: { value: 128, message: PASSWORD_LENGTH_MESSAGE },
  validate: { lower, upper, special },
};

// Dùng cho form không qua React Hook Form. Trả về lỗi đầu tiên; undefined là hợp lệ.
export function getPasswordError(value: string): string | undefined {
  if (value.length < 12 || value.length > 128) return PASSWORD_LENGTH_MESSAGE;
  for (const check of [lower, upper, special]) {
    const result = check(value);
    if (result !== true) return result;
  }
  return undefined;
}
