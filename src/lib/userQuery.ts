import type { PaginatedUsers, SortKey, User, UserQueryParams } from "../types/user";

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

function matchesSearch(user: User, q: string): boolean {
  if (!q) return true;
  const n = normalize(q);
  return (
    normalize(user.name).includes(n) ||
    normalize(user.email).includes(n) ||
    normalize(user.role).includes(n) ||
    normalize(user.department).includes(n) ||
    normalize(user.id).includes(n)
  );
}

function compareByKey(a: User, b: User, key: SortKey): number {
  const va = a[key];
  const vb = b[key];
  if (key === "createdAt") {
    return new Date(va as string).getTime() - new Date(vb as string).getTime();
  }
  return String(va).localeCompare(String(vb), "ru", { sensitivity: "base" });
}

/** Чистая функция: фильтрация, сортировка, пагинация (удобно для unit-тестов). */
export function applyUserQuery(all: User[], params: UserQueryParams): PaginatedUsers {
  let rows = all.filter((u) => matchesSearch(u, params.search));
  if (params.status !== "all") {
    rows = rows.filter((u) => u.status === params.status);
  }

  const dir = params.sortDir === "asc" ? 1 : -1;
  rows = [...rows].sort((a, b) => dir * compareByKey(a, b, params.sortKey));

  const total = rows.length;
  const pageSize = Math.max(1, params.pageSize);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, params.page), totalPages);
  const start = (page - 1) * pageSize;
  const slice = rows.slice(start, start + pageSize);

  return {
    rows: slice,
    total,
    page,
    pageSize,
    totalPages,
  };
}
