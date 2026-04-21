import { useEffect, useState } from "react";
import { fetchUsers } from "../api/fetchUsers";
import type { PaginatedUsers, UserQueryParams } from "../types/user";

export type UsersDatasetState =
  | { status: "loading" }
  | { status: "success"; data: PaginatedUsers }
  | { status: "error"; error: Error };

/** `reloadKey` увеличивают для повторной загрузки при тех же `params` (кнопка «Повторить»). */
export function useUsersDataset(params: UserQueryParams, reloadKey = 0): UsersDatasetState {
  const [state, setState] = useState<UsersDatasetState>({ status: "loading" });

  useEffect(() => {
    const ac = new AbortController();
    setState({ status: "loading" });

    fetchUsers(params, { signal: ac.signal })
      .then((data) => {
        if (ac.signal.aborted) return;
        setState({ status: "success", data });
      })
      .catch((e: unknown) => {
        if (ac.signal.aborted) return;
        if (e instanceof DOMException && e.name === "AbortError") return;
        const err = e instanceof Error ? e : new Error(String(e));
        setState({ status: "error", error: err });
      });

    return () => ac.abort();
  }, [
    params.page,
    params.pageSize,
    params.search,
    params.sortDir,
    params.sortKey,
    params.status,
    reloadKey,
  ]);

  return state;
}
