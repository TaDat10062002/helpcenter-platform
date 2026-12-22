// Chrome DevTools Protocol checks. Uses an installed browser, no test dependency.
// Run Vite at localhost:5179 first. All API responses below are in-memory mocks.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const browserPath = process.env.USERS_TEST_BROWSER || join(process.env.LOCALAPPDATA, "ms-playwright/chromium-1254/chrome-win64/chrome.exe");
assert.ok(existsSync(browserPath), "Set USERS_TEST_BROWSER to an installed Chromium browser.");
const profile = join(tmpdir(), `helpcenter-users-${Date.now()}`);
const browser = spawn(browserPath, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { windowsHide: true, stdio: "ignore" });
let ws;
try {
  for (let i = 0; i < 100 && !existsSync(join(profile, "DevToolsActivePort")); i++) await pause(100);
  const port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));
  let sequence = 0;
  const pending = new Map();
  const events = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  ws.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const callback = pending.get(message.id); pending.delete(message.id);
      if (message.error) callback?.reject(new Error(message.error.message)); else callback?.resolve(message.result);
    } else events.get(message.method)?.(message.params);
  });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const waitFor = async (expression, label = expression) => {
    for (let i = 0; i < 100; i++) { if (await evaluate(`Boolean(${expression})`)) return; await pause(60); }
    console.error(await evaluate("document.body.innerText"));
    throw new Error(`Timed out: ${label}`);
  };
  const click = async (text, scope = "document") => {
    const ok = await evaluate(`(() => {const button = [...${scope}.querySelectorAll('button, a')].find(b => (b.textContent.trim() === ${JSON.stringify(text)} || b.getAttribute('aria-label') === ${JSON.stringify(text)}) && !b.disabled && b.getAttribute('aria-disabled') !== 'true'); if (!button) return false; button.focus(); button.click(); return true;})()`);
    assert.ok(ok, `Enabled button: ${text}`);
  };
  const input = (id, value) => id === "user-tenant_id" ? evaluate(`document.querySelector('#user-tenant_id [data-value="${value}"]').click()`) : evaluate(`(() => {const el = document.getElementById(${JSON.stringify(id)}); const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(value)}); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));})()`);
  const activateTenant = (id) => evaluate(`document.getElementById(${JSON.stringify(id + '-trigger')}).click()`);
  const dialog = "document.querySelector('dialog[open]')";
  const uid = "22222222-2222-4222-8222-222222222222";
  const tid = "33333333-3333-4333-8333-333333333333";
  const tenant = (i) => ({ id: `44444444-4444-4444-8444-${String(i).padStart(12, "0")}`, name: `Tenant ${i}`, email: `t${i}@example.com`, status: "ACTIVE", slug: `tenant-${i}`, createdAt: "2026-11-20T00:00:00Z", updatedAt: "2026-11-20T00:00:00Z" });
  const initialUser = { id: uid, name: "Nguyễn An", email: "an@example.com", avatar_url: "https://example.com/a.png", tenant_id: tid, role: null, status: "ACTIVE", createdAt: "2026-11-20T00:00:00Z", updatedAt: "2026-11-20T00:00:00Z" };
  let user = { ...initialUser };
  let identity = "SUPERADMIN";
  let failure = null;
  let listFailure = false;
  let cursorFailure = false;
  let slowList = false;
  let slowDetail = false;
  let bulkRows = false;
  let otherStatus = 'ACTIVE';
  const otherUid = '55555555-5555-4555-8555-555555555555';
  let slowCursor = false;
  let emptyCursor = false;
  let failNetwork = false;
  let forceEmptyPage = false;
  const requests = [];
  const runtimeErrors = [];
  events.set("Runtime.exceptionThrown", (event) => runtimeErrors.push(event.exceptionDetails.text));
  events.set("Fetch.requestPaused", async ({ requestId, request }) => {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/^\/api\/v1/, "");
      const method = request.method;
      if (failNetwork && path === "/users" && method === "GET") { failNetwork = false; await send("Fetch.failRequest", { requestId, errorReason: "InternetDisconnected" }); return; }
      const payload = request.postData ? JSON.parse(request.postData) : undefined;
      // Never retain password values in test evidence.
      requests.push({ path, method, query: Object.fromEntries(url.searchParams), payload: payload && Object.fromEntries(Object.entries(payload).map(([k, v]) => [k, /password/i.test(k) ? "[redacted]" : v])) });
      let status = 200;
      let data;
      let message = "OK";
      if (method === "OPTIONS") data = null;
      else if (path === "/auth/me") data = identity === null ? null : { id: "superadmin", name: "Super Admin", email: "root@example.com", role: identity };
      else if (path === "/tenants/active") {
        if (slowCursor) await pause(350);
        if (url.searchParams.has("cursor") && cursorFailure) { status = 500; message = "Cursor retry"; }
        else data = emptyCursor ? { items: [], nextCursor: null, hasMore: false } : url.searchParams.has("cursor") ? { items: [tenant(100), tenant(101)], nextCursor: null, hasMore: false } : { items: Array.from({ length: 100 }, (_, i) => tenant(i + 1)), nextCursor: "opaque+/=", hasMore: true };
      } else if (path === `/tenants/${tid}`) { status = 404; message = "Tenant not found."; }
      else if (path.startsWith("/tenants/")) data = tenant(Number(path.split("-").at(-1)));
      else if (path === "/users" && method === "GET") {
        if (slowList) await pause(450);
        if (listFailure) { status = 503; message = "List unavailable"; }
        const page = Number(url.searchParams.get("page") || 1);
        const statusFilter = url.searchParams.get("status");
        const included = statusFilter ? user.status === statusFilter : user.status !== "DELETED";
        const rows = [user, ...(bulkRows ? [{ ...initialUser, id: otherUid, name: 'User Hai', email: 'hai@example.com', status: otherStatus }] : [])].filter((item) => process.env.USERS_READONLY_CHECK === '1' || (statusFilter ? item.status === statusFilter : item.status !== 'DELETED'));
        data = { items: forceEmptyPage && page > 1 ? [] : rows, pagination: { page, limit: 5, total: forceEmptyPage ? 1 : 6, totalPages: forceEmptyPage ? 1 : 2, hasPrevious: page > 1, hasNext: !forceEmptyPage && page === 1 } };
      } else if (path.startsWith("/users")) {
        if (slowDetail && method === "GET") await pause(450);
        if (failure && (failure.method === method || failure.method === "*")) { status = failure.status; message = failure.message; data = failure.details ? { errors: failure.details } : null; failure = null; }
        else if (path === '/users/bulk-delete' && method === 'POST') { user = { ...user, status: 'DELETED' }; otherStatus = 'DELETED'; data = { deletedCount: payload.ids.length }; }
        else if (path === '/users/bulk-restore' && method === 'POST') { user = { ...user, status: 'ACTIVE' }; otherStatus = 'ACTIVE'; data = { restoredCount: payload.ids.length }; }
        else if (path === "/users" && method === "POST") { const { password: _password, ...safe } = payload; user = { ...user, ...safe, status: "ACTIVE" }; data = user; }
        else if (path.endsWith("/password")) data = { success: true };
        else if (path.endsWith("/status")) { user = { ...user, status: payload.status }; data = user; }
        else if (path.endsWith("/restore")) { user = { ...user, status: "ACTIVE" }; data = user; }
        else if (method === "DELETE") { user = { ...user, status: "DELETED" }; data = user; }
        else if (method === "PATCH") { user = { ...user, ...payload }; data = user; }
        else data = user;
      } else if (["/tenants", "/packages", "/tenant-registrations"].includes(path)) data = { items: [], pagination: { page: 1, limit: 5, total: 0, totalPages: 0, hasNext: false, hasPrevious: false } };
      else data = [];
      await send("Fetch.fulfillRequest", { requestId, responseCode: status, responseHeaders: [{ name: "Content-Type", value: "application/json" }, { name: "Access-Control-Allow-Origin", value: "http://localhost:5179" }, { name: "Access-Control-Allow-Credentials", value: "true" }, { name: "Access-Control-Allow-Methods", value: "GET,POST,PATCH,DELETE,OPTIONS" }, { name: "Access-Control-Allow-Headers", value: "content-type" }], body: Buffer.from(JSON.stringify({ success: status < 400, message, data })).toString("base64") });
    } catch (error) { if (!error.message.includes("Invalid InterceptionId")) runtimeErrors.push(error.message); }
  });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Fetch.enable", { patterns: [{ resourceType: "XHR" }, { resourceType: "Fetch" }, { urlPattern: "*/api/v1/*" }] });
  const navigate = async (path = "/users") => { await send("Page.navigate", { url: `http://localhost:5179${path}` }); await waitFor("document.readyState === 'complete'"); };
  const loaded = () => waitFor("document.querySelector('table') && !document.querySelector('[aria-busy=true]') && !document.querySelector('dialog[open]')");
  const reload = async () => {
    await evaluate("document.documentElement.dataset.reloadPending = 'true'");
    await send("Page.reload");
    await waitFor("!document.documentElement.dataset.reloadPending && document.querySelector('table') && !document.querySelector('[aria-busy=true]')");
    await loaded();
  };
  const backgroundRefresh = async () => {
    await waitFor("!document.querySelector('dialog[open]') && document.querySelector('table[aria-busy=true]')");
    assert.ok(await evaluate("document.querySelector('table tbody button') !== null && document.querySelector('table [role=status]') === null"), "Mutation refresh must keep rows without a table spinner");
    assert.ok(await evaluate("[...document.querySelectorAll('table button')].every(b => b.disabled)"));
    await loaded();
    slowList = false;
  };
  const openForm = async () => { await click("Xem chi tiết"); await waitFor("document.querySelector('dialog[open] #user-name')"); };
  const expectError = (message) => waitFor(`document.querySelector('dialog[open]')?.textContent.includes(${JSON.stringify(message)})`);
  if (process.env.USERS_READONLY_CHECK === '1') {
    await navigate(); await loaded();
    for (const status of ['ACTIVE', 'INACTIVE', 'DELETED']) {
      for (const role of ['ADMIN', 'EDITOR', null]) {
        user = { ...initialUser, status, role };
        await reload(); await openForm();
        assert.ok(await evaluate("['user-name','user-email','user-role'].every(id => document.getElementById(id).matches(':disabled'))"));
        assert.equal(await evaluate("Boolean(document.querySelector('dialog[open] button[type=submit]'))"), false);
        const before = requests.length;
        await evaluate("document.querySelector('dialog[open] form').requestSubmit()"); await pause(80);
        assert.equal(requests.slice(before).filter(r => r.method === 'PATCH' && r.path === `/users/${uid}`).length, 0);
        await click('Đóng', dialog);
      }
    }
    await click('Tạo user'); await waitFor("document.getElementById('user-name')");
    assert.ok(await evaluate("['user-name','user-email','user-role'].every(id => !document.getElementById(id).matches(':disabled'))"));
    assert.ok(await evaluate("Boolean(document.querySelector('dialog[open] button[type=submit]'))"));
    assert.deepEqual(runtimeErrors, []);
    console.log('PASS: readonly detail for ADMIN/EDITOR/null and ACTIVE/INACTIVE/DELETED; no submit or update request; create fields stay enabled.');
  } else {
  await navigate();
  await waitFor("document.querySelector('table[aria-busy=true] [role=status]')");
  assert.ok(await evaluate("!document.querySelector('table').textContent.includes('Không có user')"));
  await click("Tạo user");
  await waitFor("document.querySelector('dialog[open] #user-name')");
  assert.equal(requests.filter((r) => r.path.startsWith('/tenants')).length, 0);
  assert.equal(await evaluate("Boolean(document.getElementById('user-avatar_url'))"), false);
  await click("Đóng", dialog);
  await loaded();
  await click("Bộ lọc nâng cao");
  await waitFor("document.getElementById('users-filter-dialog').open");
  assert.ok(await evaluate("document.getElementById('users-filter-dialog').contains(document.activeElement)"));
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await waitFor("!document.getElementById('users-filter-dialog').open");
  assert.ok(await evaluate("document.activeElement.textContent.includes('Bộ lọc nâng cao')"));
  assert.ok(await evaluate("document.querySelector('h1#users-title')?.textContent.includes('Quản lý user')"));
  assert.deepEqual(requests.find((r) => r.path === "/users").query, { page: "1", items_per_page: "5" });
  assert.equal(await evaluate("document.querySelectorAll('table th').length"), 7);
  const headerStyleExpression = (index) => `(() => { const s = getComputedStyle(document.querySelectorAll('table th')[${index}]); const row = getComputedStyle(document.querySelector('table thead tr')); const head = getComputedStyle(document.querySelector('table thead')); return { fontSize: s.fontSize, fontWeight: s.fontWeight, textTransform: s.textTransform, letterSpacing: s.letterSpacing, color: s.color, height: s.height, padding: s.padding, alignment: s.textAlign, background: head.backgroundColor, border: row.borderBottom }; })()`;
  const userHeaderStyle = await evaluate(headerStyleExpression(1));
  assert.ok(await evaluate("document.querySelector('table tbody td:nth-child(2) p.text-xs')?.textContent === 'an@example.com'"));
  assert.ok(await evaluate("document.querySelector('table [role=switch][aria-checked=true]') !== null && document.querySelector('[data-slot=pagination] [aria-current=page]')?.textContent === '1'"));
  assert.ok(await evaluate(`!document.querySelector('table').textContent.includes(${JSON.stringify(tid)}) && ![...document.querySelectorAll('table [title]')].some(el => el.title.includes(${JSON.stringify(tid)})) && document.querySelector('table').textContent.includes('Chưa có role')`));
  await reload();
  slowDetail = true;
  const tenantCallsBeforeEdit = requests.filter((r) => r.path === '/tenants/active').length;
  const tableTop = await evaluate("document.querySelector('table').getBoundingClientRect().top + window.scrollY");
  const detailCount = requests.filter((r) => r.path === `/users/${uid}` && r.method === "GET").length;
  await click("Xem chi tiết"); await click("Xem chi tiết");
  assert.ok(await evaluate("[...document.querySelectorAll('table button')].every(b => !b.disabled)"), "Viewing details must not disable table rows");
  assert.equal(await evaluate("document.querySelector('table').getBoundingClientRect().top + window.scrollY"), tableTop, "Detail loading must not shift the table");
  await waitFor("document.querySelector('dialog[open] #user-name')");
  await waitFor("document.querySelectorAll('#user-tenant_id [role=option]').length > 100");
  assert.ok(requests.filter((r) => r.path === '/tenants/active').length > tenantCallsBeforeEdit, 'Edit must load active tenants without interacting with the select (StrictMode may abort and replay its mount GET)');
  assert.equal(requests.filter((r) => r.path === `/users/${uid}` && r.method === "GET").length, detailCount + 1);
  slowDetail = false;
  assert.equal(await evaluate("document.getElementById('user-role').value"), "");
  assert.equal(await evaluate("document.querySelector('#user-tenant_id [aria-selected=true]')?.dataset.value"), tid);
  assert.equal(await evaluate("Boolean(document.getElementById('user-avatar_url'))"), false);
  await input("user-name", " Nguyễn Bình ");
  slowList = true;
  await click("Lưu thay đổi", dialog); await backgroundRefresh();
  assert.deepEqual(requests.filter((r) => r.method === "PATCH" && r.path === `/users/${uid}`).at(-1).payload, { name: "Nguyễn Bình" });

  await click("Tạo user"); await waitFor("document.querySelector('dialog[open]')");
  await input("user-name", " User Mới "); await input("user-email", " NEW@EXAMPLE.COM "); await input("user-password", " Mat-khau-moi "); await input("user-role", "EDITOR");
  const tenantCalls = requests.filter((r) => r.path === '/tenants/active').length;
  await evaluate("document.getElementById('user-tenant_id').focus()");
  await pause(100);
  assert.equal(requests.filter((r) => r.path === '/tenants/active').length, tenantCalls);
  slowCursor = true;
  await activateTenant('user-tenant_id');
  await waitFor("document.getElementById('user-tenant_id-loader')?.textContent.includes('Đang tải tenant')");
  const tenantPopupHeight = await evaluate("document.querySelector('dialog[open] [data-tenant-popup]').getBoundingClientRect().height");
  assert.equal(tenantPopupHeight, 256);
  const formHeightWhileLoading = await evaluate("document.querySelector('dialog[open]').getBoundingClientRect().height");
  mkdirSync(join(tmpdir(), 'helpcenter-users-evidence'), { recursive: true });
  writeFileSync(join(tmpdir(), 'helpcenter-users-evidence/tenant-first-loading.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await waitFor("document.querySelectorAll('#user-tenant_id [role=option]').length > 100");
  assert.equal(await evaluate("document.querySelector('dialog[open] [data-tenant-popup]').getBoundingClientRect().height"), tenantPopupHeight);
  assert.equal(await evaluate("document.querySelector('dialog[open]').getBoundingClientRect().height"), formHeightWhileLoading);
  assert.ok(await evaluate("getComputedStyle(document.querySelector('dialog[open] [data-tenant-popup]')).borderTopWidth === '0px' && getComputedStyle(document.getElementById('user-tenant_id')).outlineStyle === 'none'"));
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  assert.equal(await evaluate("document.activeElement.getAttribute('role')"), 'option');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  assert.equal(await evaluate("document.activeElement.id"), 'user-tenant_id-trigger');
  assert.ok(await evaluate("Boolean(document.querySelector('dialog[open]'))"));
  await activateTenant('user-tenant_id');
  slowCursor = false;
  await input("user-tenant_id", tenant(100).id);
  cursorFailure = true;
  await click("Tải thêm tenant", dialog); await waitFor("document.querySelector('dialog[open]').textContent.includes('Thử lại tải tenant')");
  assert.equal(await evaluate("document.querySelector('#user-tenant_id [aria-selected=true]')?.dataset.value"), tenant(100).id);
  cursorFailure = false;
  const cursorRequestsBeforeRetry = requests.filter((r) => r.path === "/tenants/active" && r.query.cursor).length;
  await evaluate(`(() => { const b = [...${dialog}.querySelectorAll('button')].find(b => b.textContent.trim() === 'Thử lại tải tenant'); b.click(); b.click(); })()`);
  await waitFor("document.querySelectorAll('#user-tenant_id [role=option]').length === 102");
  assert.equal(requests.filter((r) => r.path === "/tenants/active" && r.query.cursor).length, cursorRequestsBeforeRetry + 1);
  assert.equal(requests.filter((r) => r.path === "/tenants/active" && r.query.cursor).at(-1).query.cursor, "opaque+/=");
  await input("user-tenant_id", tenant(101).id);
  const createsBeforeConfirmation = requests.filter((r) => r.path === '/users' && r.method === 'POST').length;
  await click("Tạo user", dialog); await expectError("Vui lòng nhập lại mật khẩu.");
  await input('user-confirmPassword', 'different-password');
  await click("Tạo user", dialog); await expectError("Mật khẩu xác nhận không khớp.");
  assert.equal(requests.filter((r) => r.path === '/users' && r.method === 'POST').length, createsBeforeConfirmation);
  await input('user-confirmPassword', ' Mat-khau-moi ');
  failure = { method: "POST", status: 409, message: "Tenant user limit reached." };
  await click("Tạo user", dialog); await expectError("Tenant user limit reached.");
  assert.equal(await evaluate("document.getElementById('user-name').value"), " User Mới ");
  slowList = true;
  await click("Tạo user", dialog); await backgroundRefresh();
  const created = requests.filter((r) => r.path === "/users" && r.method === "POST").at(-1).payload;
  assert.deepEqual(Object.keys(created).sort(), ["email", "name", "password", "role", "tenant_id"]);
  assert.equal(created.email, "new@example.com");
  assert.equal(created.name, "User Mới");

  // Tenant stays locked during role updates; server conflicts retain edits.
  await openForm(); await waitFor("document.querySelectorAll('#user-tenant_id [role=option]').length > 100");
  await input("user-role", "ADMIN");
  for (const message of ["Tenant has no active registration.", "User email already exists.", "Tenant already has an ACTIVE ADMIN."]) {
    failure = { method: "PATCH", status: 409, message };
    await click("Lưu thay đổi", dialog); await expectError(message);
    assert.equal(await evaluate("document.querySelector('#user-tenant_id [aria-selected=true]')?.dataset.value"), user.tenant_id);
  }
  await click("Lưu thay đổi", dialog); await loaded();
  assert.deepEqual(requests.filter((r) => r.method === "PATCH" && r.path === `/users/${uid}`).at(-1).payload, { role: "ADMIN" });

  // Duplicate synchronous submits are blocked; refresh failure does not reopen a committed form.
  await openForm(); await input("user-name", "User Đã Lưu"); listFailure = true;
  const patchCount = requests.filter((r) => r.method === "PATCH" && r.path === `/users/${uid}`).length;
  await evaluate(`(() => { const form = ${dialog}.querySelector('form'); form.requestSubmit(); form.requestSubmit(); })()`);
  await waitFor("!document.querySelector('dialog[open]') && document.body.textContent.includes('Không thể tải danh sách user')");
  assert.equal(requests.filter((r) => r.method === "PATCH" && r.path === `/users/${uid}`).length, patchCount + 1);
  listFailure = false; await click("Thử lại"); await loaded();
  user = { ...user, name: "User Mới" }; await reload();

  await click("Đặt mật khẩu"); await waitFor("document.querySelector('#user-new-password')");
  await input("user-new-password", "short"); await click("Đặt mật khẩu", dialog); await expectError("từ 12 đến 128");
  await click("Đóng", dialog); await click("Đặt mật khẩu"); await waitFor("document.querySelector('#user-new-password')");
  assert.equal(await evaluate("document.getElementById('user-new-password').value"), "");
  await input("user-new-password", " Mat-khau-moi ");
  failure = { method: "PATCH", status: 409, message: "User status does not allow this operation." };
  await click("Đặt mật khẩu", dialog); await expectError("User status does not allow this operation.");
  await click("Đặt mật khẩu", dialog); await loaded();

  user = { ...user, role: "ADMIN", status: "INACTIVE" }; await reload();
  await openForm(); await input("user-role", "EDITOR");
  assert.equal(await evaluate("document.getElementById('user-tenant_id').getAttribute('aria-disabled') === 'true'"), true);
  await click("Đóng", dialog);
  failure = { method: "PATCH", status: 409, message: "Tenant already has an ACTIVE ADMIN." };
  await click("Kích hoạt"); await click("Xác nhận", dialog); await expectError("Tenant already has an ACTIVE ADMIN.");
  assert.equal(user.status, "INACTIVE"); await click("Hủy", dialog);
  await click("Kích hoạt"); await click("Xác nhận", dialog); await loaded(); assert.equal(user.status, "ACTIVE");
  assert.equal(await evaluate("document.querySelector('table button[aria-label=\"Xóa mềm\"]') !== null"), false);
  await evaluate("document.querySelector('table thead input[type=checkbox]').click()");
  await click("Xóa đã chọn (1)"); slowList = true; await click("Xóa mềm 1 user", dialog); await backgroundRefresh(); assert.equal(user.status, "DELETED");
  await input("users-status", "DELETED"); await loaded();
  assert.ok(await evaluate("!document.querySelector('table').textContent.includes('Khôi phục') && !document.querySelector('table').textContent.includes('Đặt mật khẩu')"));
  await click("Xem chi tiết"); await waitFor("document.querySelector('dialog[open]')");
  assert.ok(await evaluate("document.getElementById('user-name').matches(':disabled')"));
  await click("Đóng", dialog);
  await evaluate("document.querySelector('table thead input[type=checkbox]').click()");
  await click("Khôi phục đã chọn (1)"); failure = { method: "POST", status: 409, message: "Tenant user limit reached." }; await click("Khôi phục 1 user", dialog); await expectError("Tenant user limit reached."); assert.equal(user.status, "DELETED");
  await click("Khôi phục 1 user", dialog); await loaded(); assert.equal(user.status, "ACTIVE");
  await click("Xóa bộ lọc"); await loaded();

  await input("users-tenant-id", "bad-uuid"); await pause(150);
  assert.ok(await evaluate("document.querySelector('[role=alert]').textContent.includes('UUID')"));
  assert.equal(requests.some((r) => r.query?.tenant_id === "bad-uuid"), false);
  await click("Xóa bộ lọc"); await loaded();
  await input("users-tenant-id", tenant(101).id); await input("users-status", "ACTIVE"); await input("users-search", "User M?i"); await pause(600); await loaded();
  const query = requests.filter((r) => r.path === "/users" && r.method === "GET").at(-1).query;
  assert.deepEqual(query, { page: "1", items_per_page: "5", search: "User M?i", status: "ACTIVE", tenant_id: tenant(101).id });

