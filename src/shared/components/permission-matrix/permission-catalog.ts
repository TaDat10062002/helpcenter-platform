import type { CatalogItem, PermissionModule } from "./types";

const groupNames: Record<string, string> = {
  user: "Người dùng",
  role: "Vai trò",
  category: "Danh mục",
  section: "Chuyên mục",
  article: "Bài viết",
  review: "Duyệt bài",
  media: "Thư viện media",
  settings: "Cài đặt",
  chatbot: "Chatbot AI",
  faq_category: "Danh mục FAQ",
  faq: "FAQ",
};

export function groupPermissionCatalog(
  items: CatalogItem[],
): PermissionModule[] {
  const groups = new Map<string, PermissionModule>();
  const orderByCode = new Map(
    items.map((item) => [item.code, item.displayOrder]),
  );

  for (const item of items) {
    let group = groups.get(item.groupCode);
    if (!group) {
      group = {
        code: item.groupCode,
        name: groupNames[item.groupCode] ?? item.groupCode,
        permissions: [],
      };
      groups.set(item.groupCode, group);
    }
    group.permissions.push({ code: item.code, name: item.name });
  }

  return [...groups.values()].map((group) => ({
    ...group,
    permissions: group.permissions.sort(
      (a, b) => (orderByCode.get(a.code) ?? 0) - (orderByCode.get(b.code) ?? 0),
    ),
  }));
}

export function togglePermissionCodes(
  selectedCodes: string[],
  catalogCodes: string[],
  codes: string[],
  checked: boolean,
): string[] {
  const allowed = new Set(catalogCodes);
  const next = new Set(selectedCodes.filter((code) => allowed.has(code)));
  for (const code of codes) {
    if (!allowed.has(code)) continue;
    if (checked) next.add(code);
    else next.delete(code);
  }
  return [...next];
}
