import { abortableDelay } from "./delay";
import { applyUserQuery } from "../lib/userQuery";
import type { PaginatedUsers, User, UserQueryParams } from "../types/user";

const DATA_URL = "/data/users.json";
const SIMULATED_LATENCY_MS = 420;

let cache: User[] | null = null;

export function resetUsersCacheForTests(): void {
  cache = null;
}

async function loadAllUsers(signal: AbortSignal): Promise<User[]> {
  if (cache) return cache;
  const res = await fetch(DATA_URL, { signal });
  if (!res.ok) {
    throw new Error(`Ошибка загрузки: ${res.status} ${res.statusText}`);
  }
  const data = (await res.json()) as User[];
  cache = data;
  return data;
}

/**
 * Имитация запроса к API: задержка + отмена предыдущего вызова через signal,
 * затем фильтрация/сортировка на клиенте (как ответ сервера).
 */
export async function fetchUsers(
  params: UserQueryParams,
  init?: { signal?: AbortSignal }
): Promise<PaginatedUsers> {
  const signal = init?.signal ?? new AbortController().signal;

  await abortableDelay(SIMULATED_LATENCY_MS, signal);
  const all = await loadAllUsers(signal);

  return applyUserQuery(all, params);
}
