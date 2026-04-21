import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const roles = ["Инженер", "Аналитик", "Дизайнер", "Менеджер", "QA"];
const departments = ["Платформа", "Продукт", "Данные", "Инфраструктура", "Поддержка"];
const statuses = ["active", "invited", "suspended"];

const users = Array.from({ length: 156 }, (_, i) => {
  const id = String(i + 1);
  const name = `Сотрудник ${id.padStart(3, "0")}`;
  const email = `user${id}@example.org`;
  return {
    id,
    name,
    email,
    role: roles[i % roles.length],
    department: departments[i % departments.length],
    status: statuses[i % statuses.length],
    createdAt: new Date(2023, (i % 12), (i % 28) + 1).toISOString().slice(0, 10),
  };
});

const out = join(__dirname, "..", "public", "data", "users.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(users, null, 2), "utf8");
console.log("Wrote", out, users.length, "users");
