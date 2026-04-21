import type { Meta } from "@storybook/react";
import { useReducer } from "react";
import type { SortDir, SortKey } from "../../types/user";
import { DataTable } from "./DataTable";

type SortState = { sortKey: SortKey; sortDir: SortDir };

function sortReducer(state: SortState, key: SortKey): SortState {
  if (state.sortKey === key) {
    return { ...state, sortDir: state.sortDir === "asc" ? "desc" : "asc" };
  }
  return { sortKey: key, sortDir: "asc" };
}

const meta = {
  title: "Components/DataTable",
  component: DataTable,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof DataTable>;

export default meta;

const rows = Array.from({ length: 24 }, (_, i) => ({
  id: String(i + 1),
  name: `Пользователь ${i + 1}`,
  email: `user${i + 1}@demo.dev`,
  role: i % 2 === 0 ? "Инженер" : "Аналитик",
  department: i % 3 === 0 ? "Платформа" : "Продукт",
  status: (["active", "invited", "suspended"] as const)[i % 3],
  createdAt: "2024-06-01",
}));

function Stateful() {
  const [{ sortKey, sortDir }, dispatchSort] = useReducer(sortReducer, {
    sortKey: "name",
    sortDir: "asc",
  } satisfies SortState);

  return (
    <DataTable rows={rows} sortKey={sortKey} sortDir={sortDir} onSort={dispatchSort} loading={false} />
  );
}

export const Playground = {
  render: () => <Stateful />,
};
