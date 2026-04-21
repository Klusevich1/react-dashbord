import { describe, expect, it } from "vitest";
import type { User } from "../types/user";
import { applyUserQuery } from "./userQuery";

const sample: User[] = [
  {
    id: "1",
    name: "Анна",
    email: "anna@example.org",
    role: "Инженер",
    department: "Платформа",
    status: "active",
    createdAt: "2024-01-02",
  },
  {
    id: "2",
    name: "Борис",
    email: "boris@example.org",
    role: "Аналитик",
    department: "Продукт",
    status: "invited",
    createdAt: "2024-01-10",
  },
  {
    id: "3",
    name: "Вера",
    email: "vera@example.org",
    role: "Инженер",
    department: "Данные",
    status: "suspended",
    createdAt: "2024-01-05",
  },
];

describe("applyUserQuery", () => {
  it("фильтрует по поиску без учёта регистра", () => {
    const r = applyUserQuery(sample, {
      search: "инженер",
      status: "all",
      sortKey: "name",
      sortDir: "asc",
      page: 1,
      pageSize: 10,
    });
    expect(r.total).toBe(2);
    expect(r.rows.map((u) => u.name)).toEqual(["Анна", "Вера"]);
  });

  it("фильтрует по статусу", () => {
    const r = applyUserQuery(sample, {
      search: "",
      status: "invited",
      sortKey: "name",
      sortDir: "asc",
      page: 1,
      pageSize: 10,
    });
    expect(r.total).toBe(1);
    expect(r.rows[0].name).toBe("Борис");
  });

  it("сортирует по дате", () => {
    const r = applyUserQuery(sample, {
      search: "",
      status: "all",
      sortKey: "createdAt",
      sortDir: "desc",
      page: 1,
      pageSize: 10,
    });
    expect(r.rows.map((u) => u.name)).toEqual(["Борис", "Вера", "Анна"]);
  });

  it("пагинирует", () => {
    const r = applyUserQuery(sample, {
      search: "",
      status: "all",
      sortKey: "name",
      sortDir: "asc",
      page: 2,
      pageSize: 2,
    });
    expect(r.totalPages).toBe(2);
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].name).toBe("Вера");
  });
});
