import { memo, useCallback } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import type { SortDir, SortKey, User, UserStatus } from "../../types/user";

const NARROW_QUERY = "(max-width: 52rem)";

const SORT_KEYS: SortKey[] = [
  "name",
  "email",
  "role",
  "department",
  "status",
  "createdAt",
];

function formatStatus(s: UserStatus): string {
  switch (s) {
    case "active":
      return "Активен";
    case "invited":
      return "Приглашён";
    case "suspended":
      return "Заблокирован";
    default:
      return s;
  }
}

const colLabel: Record<SortKey, string> = {
  name: "Имя",
  email: "Email",
  role: "Роль",
  department: "Отдел",
  status: "Статус",
  createdAt: "Дата",
};

const statusBadgeClass: Record<UserStatus, string> = {
  active: "bg-success/15 text-success",
  invited: "bg-warning/15 text-warning",
  suspended: "bg-danger/15 text-danger",
};

export interface DataTableProps {
  rows: User[];
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  loading?: boolean;
}

const DataRow = memo(function DataRow({
  user,
  "aria-rowindex": ariaRowIndex,
  stacked,
}: {
  user: User;
  "aria-rowindex": number;
  stacked: boolean;
}) {
  const cellBase = stacked
    ? "grid grid-cols-[minmax(6rem,38%)_1fr] items-start gap-3 border-0 py-1 before:text-xs before:font-semibold before:text-muted before:content-[attr(data-label)]"
    : "border-b border-border-subtle px-4 py-2.5 align-middle";

  return (
    <tr
      className={
        stacked
          ? "even:bg-row-alt grid grid-cols-1 gap-1.5 border-b border-border p-4"
          : "even:bg-row-alt"
      }
      aria-rowindex={ariaRowIndex}
    >
      <td className={cellBase} data-label={colLabel.name}>
        {user.name}
      </td>
      <td className={cellBase} data-label={colLabel.email}>
        <span className="break-all">{user.email}</span>
      </td>
      <td className={cellBase} data-label={colLabel.role}>
        {user.role}
      </td>
      <td className={cellBase} data-label={colLabel.department}>
        {user.department}
      </td>
      <td className={cellBase} data-label={colLabel.status}>
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeClass[user.status]}`}
        >
          {formatStatus(user.status)}
        </span>
      </td>
      <td className={cellBase} data-label={colLabel.createdAt}>
        {user.createdAt}
      </td>
    </tr>
  );
});

export function DataTable({ rows, sortKey, sortDir, onSort, loading }: DataTableProps) {
  const narrow = useMediaQuery(NARROW_QUERY);

  const sortAria = useCallback(
    (key: SortKey): "ascending" | "descending" | "none" => {
      if (sortKey !== key) return "none";
      return sortDir === "asc" ? "ascending" : "descending";
    },
    [sortKey, sortDir]
  );

  const headerRow = (
    <tr>
      {SORT_KEYS.map((key) => (
        <th
          key={key}
          scope="col"
          className="p-0 text-left font-semibold whitespace-nowrap text-muted"
          aria-sort={sortAria(key)}
        >
          <button
            type="button"
            className="inline-flex w-full cursor-pointer items-center gap-1 border-0 bg-transparent px-4 py-3 text-left font-inherit text-inherit hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
            onClick={() => onSort(key)}
            aria-label={`Сортировать по ${colLabel[key]}`}
          >
            <span>{colLabel[key]}</span>
            <span className="text-xs opacity-70" aria-hidden>
              {sortKey === key ? (sortDir === "asc" ? " ▲" : " ▼") : " ⇅"}
            </span>
          </button>
        </th>
      ))}
    </tr>
  );

  const mobileSort =
    narrow && rows.length > 0 ? (
      <div
        className="flex flex-wrap items-end gap-3 border-b border-border bg-surface-elevated px-4 py-3"
        role="group"
        aria-label="Сортировка таблицы"
      >
        <div className="flex min-w-[min(100%,14rem)] flex-1 flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted" htmlFor="table-sort-key">
            Сортировать по
          </label>
          <select
            id="table-sort-key"
            className="rounded-sm border border-border bg-surface px-2.5 py-2 font-inherit text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-0"
            value={sortKey}
            onChange={(e) => onSort(e.target.value as SortKey)}
          >
            {SORT_KEYS.map((key) => (
              <option key={key} value={key}>
                {colLabel[key]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="cursor-pointer rounded-sm border border-border bg-surface px-3.5 py-2 font-semibold text-foreground font-inherit hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-0"
          onClick={() => onSort(sortKey)}
          aria-label={
            sortDir === "asc"
              ? "Сортировка по возрастанию, нажмите для убывания"
              : "Сортировка по убыванию, нажмите для возрастания"
          }
        >
          {sortDir === "asc" ? "A → Z" : "Z → A"}
        </button>
      </div>
    ) : null;

  const bodyContent =
    rows.length === 0 ? (
      <tr>
        <td colSpan={6} className="px-4 py-8 text-center text-muted">
          Нет строк для отображения
        </td>
      </tr>
    ) : (
      rows.map((user, index) => (
        <DataRow key={user.id} user={user} stacked={narrow} aria-rowindex={index + 2} />
      ))
    );

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-border bg-surface"
      role="region"
      aria-label="Таблица сотрудников"
      aria-busy={loading}
    >
      {mobileSort}
      <div
        className="max-h-[min(60vh,36rem)] max-[52rem]:max-h-none overflow-auto outline-none focus-visible:shadow-[0_0_0_2px_var(--color-focus)]"
        tabIndex={0}
      >
        <table className="w-full border-separate border-spacing-0 text-[0.9375rem]">
          <caption className="sr-only">Список сотрудников</caption>
          <thead
            className={
              narrow
                ? "sr-only"
                : "sticky top-0 z-10 bg-surface-elevated shadow-[0_1px_0_0_var(--color-border)]"
            }
          >
            {headerRow}
          </thead>
          <tbody className="relative">{bodyContent}</tbody>
        </table>
      </div>
      {loading ? (
        <div className="pointer-events-none absolute inset-0 bg-surface/55 backdrop-blur-sm" aria-hidden />
      ) : null}
    </div>
  );
}
