import { authenticatedRequest, AuthApiError } from "@/lib/auth-api";

export type UserRecord = {
  id: number;
  name: string;
  email: string;
  mobile: string | null;
  department: string | null;
  role: string;
};

export type UserRoleOption = {
  id: number;
  name: string;
};

export type UserFormValues = {
  name: string;
  email: string;
  mobile: string;
  department: string;
  role_id: number;
  password: string;
  password_confirmation: string;
};

export type UserEditRecord = Omit<UserRecord, "role"> & {
  role_id: number | null;
};

export type UserPayload = Omit<
  UserFormValues,
  "password" | "password_confirmation" | "mobile" | "department"
> & {
  mobile: string | null;
  department: string | null;
  password?: string;
  password_confirmation?: string;
};

type ApiResponse<T> = {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
};

function assertSuccess(response: ApiResponse<unknown>): void {
  if (response.success !== true && response.status !== true) {
    throw new AuthApiError(
      response.message ?? "The server returned an unexpected response.",
      502,
      response.errors,
    );
  }
}

function readList<T>(response: ApiResponse<T[]>): T[] {
  assertSuccess(response);
  if (!Array.isArray(response.data)) {
    throw new AuthApiError("The server returned an invalid list.", 502);
  }
  return response.data;
}

function readRoleOptions(value: unknown): UserRoleOption[] {
  if (!Array.isArray(value)) {
    throw new AuthApiError("The server returned an invalid roles list.", 502);
  }
  return value.map((role) => {
    if (
      typeof role !== "object" ||
      role === null ||
      !("id" in role) ||
      !("name" in role) ||
      typeof role.name !== "string"
    ) {
      throw new AuthApiError("The server returned an invalid role.", 502);
    }
    const id = Number(role.id);
    if (!Number.isInteger(id)) {
      throw new AuthApiError("The server returned an invalid role ID.", 502);
    }
    return { id, name: role.name };
  });
}

export const usersApi = {
  async list() {
    const response =
      await authenticatedRequest<ApiResponse<UserRecord[]>>("users");
    return readList(response);
  },

  async roles() {
    const response =
      await authenticatedRequest<ApiResponse<UserRoleOption[]>>("role-list");
    assertSuccess(response);
    return readRoleOptions(response.data);
  },

  async edit(id: number) {
    const response = await authenticatedRequest<
      ApiResponse<{
        user?: UserEditRecord;
        roles?: UserRoleOption[];
      }>
    >(`user-edit-data/${id}`);
    assertSuccess(response);
    const user = response.data?.user;
    if (!user || typeof user.name !== "string" || typeof user.email !== "string") {
      throw new AuthApiError("The server returned invalid user edit data.", 502);
    }
    return {
      user,
      roles: readRoleOptions(response.data?.roles),
    };
  },

  async create(payload: UserPayload) {
    const response = await authenticatedRequest<ApiResponse<unknown>>(
      "user-store",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    assertSuccess(response);
  },

  async update(id: number, payload: UserPayload) {
    const response = await authenticatedRequest<ApiResponse<unknown>>(
      `user-update/${id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    assertSuccess(response);
  },

  async remove(id: number) {
    const response = await authenticatedRequest<ApiResponse<unknown>>(
      `user-delete/${id}`,
      { method: "DELETE" },
    );
    assertSuccess(response);
  },
};
