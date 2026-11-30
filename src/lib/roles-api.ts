import { authenticatedRequest, AuthApiError } from "@/lib/auth-api";

export type Role = {
  id: number;
  name: string;
  guard: string;
  permissions: string[];
};

export type Permission = {
  id: number;
  name: string;
  permission_name?: string;
  permission_type?: string;
  group_name?: string;
};

export type PermissionCategory = {
  name: string;
  permissions: Permission[];
};

export type PermissionGroup = {
  name: string;
  categories: PermissionCategory[];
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

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asEntries(value: unknown): [string, unknown][] {
  if (Array.isArray(value)) {
    return value.map((entry, index) => [String(index), entry]);
  }
  return Object.entries(asRecord(value));
}

function readPermission(value: unknown): Permission | null {
  const record = asRecord(value);
  const id = Number(record.id);
  if (!Number.isInteger(id) || typeof record.name !== "string") return null;

  return {
    id,
    name: record.name,
    permission_name:
      typeof record.permission_name === "string"
        ? record.permission_name
        : undefined,
    permission_type:
      typeof record.permission_type === "string"
        ? record.permission_type
        : undefined,
    group_name:
      typeof record.group_name === "string" ? record.group_name : undefined,
  };
}

function readGroupedPermissions(data: unknown): PermissionGroup[] {
  const groups = asEntries(data).flatMap(([groupName, rawCategories]) => {
    const categories = asEntries(rawCategories).flatMap(
      ([categoryName, rawPermissions]) => {
        const permissions = asEntries(rawPermissions)
          .map(([, permission]) => readPermission(permission))
          .filter((permission): permission is Permission => permission !== null);
        return permissions.length > 0 ? [{ name: categoryName, permissions }] : [];
      },
    );
    return categories.length > 0 ? [{ name: groupName, categories }] : [];
  });

  if (groups.length === 0) {
    throw new AuthApiError("The server returned no grouped permissions.", 502);
  }
  return groups;
}

export function groupFlatPermissions(
  permissions: Permission[],
): PermissionGroup[] {
  return [
    {
      name: "Permissions",
      categories: [{ name: "Available permissions", permissions }],
    },
  ];
}

export const rolesApi = {
  async list() {
    const response = await authenticatedRequest<ApiResponse<Role[]>>("roles");
    assertSuccess(response);
    if (!Array.isArray(response.data)) {
      throw new AuthApiError("The server returned an invalid roles list.", 502);
    }
    return response.data;
  },

  async permissions() {
    const response =
      await authenticatedRequest<ApiResponse<unknown>>("permissions");
    assertSuccess(response);
    return readGroupedPermissions(response.data);
  },

  async edit(id: number) {
    const response = await authenticatedRequest<
      ApiResponse<{
        role?: { id: number; name: string; permissions: number[] };
        permissions?: Permission[];
      }>
    >(`role-edit-data/${id}`);
    assertSuccess(response);
    const role = response.data?.role;
    const permissions = response.data?.permissions;
    if (
      !role ||
      typeof role.name !== "string" ||
      !Array.isArray(role.permissions) ||
      !Array.isArray(permissions)
    ) {
      throw new AuthApiError("The server returned invalid role edit data.", 502);
    }

    return {
      role,
      permissions: permissions
        .map(readPermission)
        .filter((permission): permission is Permission => permission !== null),
    };
  },

  async create(name: string, permissions: number[]) {
    const response = await authenticatedRequest<ApiResponse<unknown>>(
      "role-store",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, permissions }),
      },
    );
    assertSuccess(response);
  },

  async update(id: number, name: string, permissions: number[]) {
    const response = await authenticatedRequest<ApiResponse<unknown>>(
      `role-update/${id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, permissions }),
      },
    );
    assertSuccess(response);
  },

  async remove(id: number) {
    const response = await authenticatedRequest<ApiResponse<unknown>>(
      `role-delete/${id}`,
      { method: "DELETE" },
    );
    assertSuccess(response);
  },
};
