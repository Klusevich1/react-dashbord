import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useUsersDataset } from "../../hooks/useUsersDataset";
import type { SortDir, SortKey, UserQueryParams, UserStatus } from "../../types/user";
import { DataTable } from "../DataTable/DataTable";

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
const SEARCH_DEBOUNCE_MS = 350;

type SortState = { sortKey: SortKey; sortDir: SortDir };

function sortReducer(state: SortState, key: SortKey): SortState {
  if (state.sortKey === key) {
    return { ...state, sortDir: state.sortDir === "asc" ? "desc" : "asc" };
  }
  return { sortKey: key, sortDir: "asc" };
}

function statusLabel(s: UserStatus | "all"): string {
  switch (s) {
    case "all":
      return "Все статусы";
    case "active":
      return "Активен";
    case "invited":
      return "Приглашён";
    case "suspended":
      return "Заблокирован";
    default:
      return String(s);
  }
}

const fieldLabel = "text-xs font-semibold text-muted";
const inputClass =
  "rounded-sm border border-border bg-surface px-3 py-2 text-foreground font-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-0";

export function Dashboard() {
  const { theme, toggleTheme } = useTheme();
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);
  const [status, setStatus] = useState<UserStatus | "all">("all");
  const [{ sortKey, sortDir }, dispatchSort] = useReducer(sortReducer, {
    sortKey: "name",
    sortDir: "asc",
  } satisfies SortState);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(10);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const params: UserQueryParams = useMemo(
    () => ({
      search: debouncedSearch,
      status,
      sortKey,
      sortDir,
      page,
      pageSize,
    }),
    [debouncedSearch, status, sortKey, sortDir, page, pageSize]
  );

  const dataset = useUsersDataset(params, reloadKey);

  const handleSort = useCallback((key: SortKey) => {
    dispatchSort(key);
    setPage(1);
  }, []);

  const totalPages = dataset.status === "success" ? dataset.data.totalPages : 1;
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (dataset.status === "success" && page > dataset.data.totalPages && dataset.data.totalPages > 0) {
      setPage(dataset.data.totalPages);
    }
  }, [dataset, page]);

  const rows = dataset.status === "success" ? dataset.data.rows : [];
  const total = dataset.status === "success" ? dataset.data.total : 0;
  const loading = dataset.status === "loading";
  const error = dataset.status === "error" ? dataset.error : null;

  const retry = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const canPrev = safePage > 1;
  const canNext = dataset.status === "success" && safePage < dataset.data.totalPages;

  return (
    <div className="flex min-h-screen flex-col bg-page-bg text-foreground">
      <header className="border-b border-border bg-surface-elevated">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-4 px-5 py-6">
          <div>
            <h1 className="m-0 text-[clamp(1.35rem,2.5vw,1.75rem)] font-bold tracking-tight">
              Панель сотрудников
            </h1>
            <p className="mt-1.5 max-w-2xl text-[0.9375rem] leading-snug text-muted">
              Данные загружаются при открытии; поиск с задержкой, запросы отменяются при смене
              фильтров.
            </p>
          </div>
          <button
            type="button"
            className="cursor-pointer rounded-sm border border-border bg-surface px-3.5 py-2 font-semibold text-foreground font-inherit hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
            onClick={toggleTheme}
            aria-pressed={theme === "dark"}
            aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
          >
            {theme === "dark" ? "☀ Светлая" : "☾ Тёмная"}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-10 pt-5" id="main-content">
        <section className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4" aria-label="Фильтры и поиск">
          <div className="flex flex-col gap-1.5">
            <label className={fieldLabel} htmlFor="search-input">
              Поиск
            </label>
            <input
              id="search-input"
              className={inputClass}
              type="search"
              name="search"
              placeholder="Имя, email, отдел, роль…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              autoComplete="off"
              aria-describedby="search-hint"
            />
            <p id="search-hint" className="m-0 text-xs text-muted">
              Ввод с задержкой {SEARCH_DEBOUNCE_MS} ms перед запросом
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={fieldLabel} htmlFor="status-filter">
              Статус
            </label>
            <select
              id="status-filter"
              className={inputClass}
              value={status}
              onChange={(e) => setStatus(e.target.value as UserStatus | "all")}
            >
              <option value="all">{statusLabel("all")}</option>
              <option value="active">{statusLabel("active")}</option>
              <option value="invited">{statusLabel("invited")}</option>
              <option value="suspended">{statusLabel("suspended")}</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={fieldLabel}>На странице</span>
            <div className="inline-flex overflow-hidden rounded-sm border border-border" role="group" aria-label="Размер страницы">
              {PAGE_SIZE_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`cursor-pointer border-0 border-r border-border bg-surface px-3 py-1.5 font-inherit text-foreground last:border-r-0 hover:bg-hover focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset ${
                    pageSize === n ? "bg-accent-soft font-bold" : ""
                  }`}
                  onClick={() => {
                    setPageSize(n);
                    setPage(1);
                  }}
                  aria-pressed={pageSize === n}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </section>

        {error ? (
          <div
            className="mb-4 rounded-lg border border-danger/40 bg-danger/10 p-4"
            role="alert"
          >
            <p className="m-0 mb-1.5 font-bold">Не удалось загрузить данные</p>
            <p className="m-0 mb-3 text-[0.9375rem]">{error.message}</p>
            <button
              type="button"
              className="cursor-pointer rounded-sm border border-border bg-surface px-3.5 py-1.5 font-semibold font-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
              onClick={retry}
            >
              Повторить
            </button>
          </div>
        ) : null}

        <section className="flex flex-col gap-3" aria-labelledby="table-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="table-heading" className="m-0 text-lg font-bold">
              Таблица
            </h2>
            {dataset.status === "success" ? (
              <p className="m-0 text-sm text-muted" aria-live="polite">
                Показано {rows.length} из {total} записей · страница {safePage} из {totalPages}
              </p>
            ) : loading ? (
              <p className="m-0 text-sm text-muted" aria-live="polite">
                Загрузка…
              </p>
            ) : null}
          </div>

          <DataTable
            rows={rows}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={handleSort}
            loading={loading && !error}
          />

          <nav className="flex flex-wrap items-center justify-end gap-3" aria-label="Пагинация">
            <button
              type="button"
              className="cursor-pointer rounded-sm border border-border bg-surface px-3.5 py-1.5 font-semibold font-inherit disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 enabled:hover:bg-hover"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!canPrev || loading}
              aria-label="Предыдущая страница"
            >
              Назад
            </button>
            <span className="font-semibold tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="cursor-pointer rounded-sm border border-border bg-surface px-3.5 py-1.5 font-semibold font-inherit disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 enabled:hover:bg-hover"
              onClick={() => setPage((p) => p + 1)}
              disabled={!canNext || loading}
              aria-label="Следующая страница"
            >
              Вперёд
            </button>
          </nav>
        </section>
      </main>

      <footer className="border-t border-border px-5 py-4 text-center text-muted">
        <small>Тестовое задание · демо-данные: public/data/users.json</small>
      </footer>
    </div>
  );
}
