export type UserStatus = "active" | "invited" | "suspended";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: UserStatus;
  createdAt: string;
}

export type SortKey = "name" | "email" | "role" | "department" | "status" | "createdAt";

export type SortDir = "asc" | "desc";

export interface UserQueryParams {
  search: string;
  status: UserStatus | "all";
  sortKey: SortKey;
  sortDir: SortDir;
  page: number;
  pageSize: number;
}

export interface PaginatedUsers {
  rows: User[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
