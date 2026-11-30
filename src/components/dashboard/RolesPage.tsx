"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Eye,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import RoleEditorDialog from "@/components/dashboard/RoleEditorDialog";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  type PermissionGroup,
  type Role,
  groupFlatPermissions,
  rolesApi,
} from "@/lib/roles-api";
import { AuthApiError } from "@/lib/auth-api";

type RoleEditor = {
  mode: "create" | "edit";
  roleId?: number;
  name: string;
  permissionIds: number[];
  permissionGroups: PermissionGroup[];
};

function getErrorMessage(error: unknown) {
  if (error instanceof AuthApiError && error.errors) {
    const firstError = Object.values(error.errors).flat()[0];
    if (firstError) return firstError;
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

function PermissionCatalog({ groups }: { groups: PermissionGroup[] }) {
  return (
    <section
      id="permissions"
      className="mt-6 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30"
    >
      <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
        <h2 className="text-base font-semibold text-slate-900">
          Permission catalog
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Available API permissions grouped by workspace area.
        </p>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
        {groups.map((group) => (
          <article
            key={group.name}
            className="overflow-hidden rounded-xl border border-slate-200"
          >
            <h3 className="bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800">
              {group.name}
            </h3>
            <div className="divide-y divide-slate-100">
              {group.categories.map((category) => (
                <div key={category.name} className="px-4 py-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {category.name}
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {category.permissions.map((permission) => (
                      <li
                        key={permission.id}
                        className="flex items-start justify-between gap-3 text-sm"
                      >
                        <span className="font-medium text-slate-700">
                          {permission.permission_type ?? permission.name}
                        </span>
                        {permission.permission_type && (
                          <span className="break-all text-right text-[11px] text-slate-400">
                            {permission.name}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function RolesPage() {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const canCreate = permissions.includes("api.role.create");
  const canEdit = permissions.includes("api.role.edit");
  const canDelete = permissions.includes("api.role.destroy");

  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editor, setEditor] = useState<RoleEditor | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [isEditorLoading, setIsEditorLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingRoleId, setDeletingRoleId] = useState<number | null>(null);
  const [permissionGroups, setPermissionGroups] = useState<
    PermissionGroup[] | null
  >(null);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isCatalogLoading, setIsCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const reloadRoles = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setRoles(await rolesApi.list());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void rolesApi
      .list()
      .then((result) => {
        if (active) setRoles(result);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function getPermissionGroups() {
    if (permissionGroups) return permissionGroups;
    const groups = await rolesApi.permissions();
    setPermissionGroups(groups);
    return groups;
  }

  async function openCreateEditor() {
    setActionError(null);
    setEditorError(null);
    setIsEditorLoading(true);
    try {
      const groups = await getPermissionGroups();
      setEditor({
        mode: "create",
        name: "",
        permissionIds: [],
        permissionGroups: groups,
      });
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsEditorLoading(false);
    }
  }

  async function openEditEditor(role: Role) {
    setActionError(null);
    setEditorError(null);
    setIsEditorLoading(true);
    try {
      const details = await rolesApi.edit(role.id);
      const groups = canCreate
        ? await getPermissionGroups()
        : groupFlatPermissions(details.permissions);
      setEditor({
        mode: "edit",
        roleId: role.id,
        name: details.role.name,
        permissionIds: details.role.permissions.map(Number),
        permissionGroups: groups,
      });
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsEditorLoading(false);
    }
  }

  async function handleSaveRole(name: string, permissionIds: number[]) {
    if (!editor) return;
    setIsSaving(true);
    setEditorError(null);
    try {
      if (editor.mode === "create") {
        await rolesApi.create(name, permissionIds);
        setNotice("Role created successfully.");
      } else if (editor.roleId !== undefined) {
        await rolesApi.update(editor.roleId, name, permissionIds);
        setNotice("Role updated successfully.");
      }
      setEditor(null);
      setActionError(null);
      await reloadRoles();
    } catch (error) {
      setEditorError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteRole(role: Role) {
    if (
      !window.confirm(
        `Delete the "${role.name}" role? This will remove its permission assignments.`,
      )
    ) {
      return;
    }

    setDeletingRoleId(role.id);
    setActionError(null);
    setNotice(null);
    try {
      await rolesApi.remove(role.id);
      setNotice(`"${role.name}" was deleted.`);
      await reloadRoles();
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setDeletingRoleId(null);
    }
  }

  async function togglePermissionCatalog() {
    if (isCatalogOpen) {
      setIsCatalogOpen(false);
      return;
    }
    setIsCatalogOpen(true);
    if (permissionGroups) return;

    setIsCatalogLoading(true);
    setCatalogError(null);
    try {
      await getPermissionGroups();
    } catch (error) {
      setCatalogError(getErrorMessage(error));
    } finally {
      setIsCatalogLoading(false);
    }
  }

  const isMutating = isEditorLoading || isSaving;

  return (
    <main>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            People & access
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Roles & permissions
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Create roles and manage their grouped API permissions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          {canCreate && (
            <button
              type="button"
              onClick={() => void togglePermissionCatalog()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Eye size={16} />
              {isCatalogOpen ? "Hide permissions" : "View permissions"}
            </button>
          )}
          {canCreate && (
            <button
              type="button"
              disabled={isMutating}
              onClick={() => void openCreateEditor()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {isEditorLoading && !editor ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              Create role
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span className="flex-1">{actionError}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setActionError(null)}
            className="rounded p-0.5 hover:bg-rose-100"
          >
            <X size={15} />
          </button>
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <ShieldCheck size={17} />
          <span>{notice}</span>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Workspace roles
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {roles.length} {roles.length === 1 ? "role" : "roles"} configured
            </p>
          </div>
          <button
            type="button"
            onClick={() => void reloadRoles()}
            disabled={isLoading}
            className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={isLoading ? "animate-spin" : undefined}
            />
            Refresh
          </button>
        </div>

        {loadError && (
          <div className="m-5 flex flex-col items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
            <p role="alert" className="flex-1 text-sm text-rose-700">
              {loadError}
            </p>
            <button
              type="button"
              onClick={() => void reloadRoles()}
              className="text-sm font-semibold text-rose-700 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-slate-500">
            <LoaderCircle size={17} className="animate-spin" />
            Loading roles...
          </div>
        ) : !loadError && roles.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <UsersRound className="mx-auto size-9 text-slate-300" />
            <h3 className="mt-3 text-sm font-semibold text-slate-800">
              No roles found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {canCreate
                ? "Create a role to define a set of workspace permissions."
                : "There are no API roles available to display."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium text-slate-500">
                  <th scope="col" className="px-5 py-3.5 font-medium sm:px-6">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    Guard
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    Permissions
                  </th>
                  {(canEdit || canDelete) && (
                    <th scope="col" className="px-5 py-3.5 text-right font-medium sm:px-6">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {roles.map((role) => (
                  <tr key={role.id} className="align-top">
                    <th
                      scope="row"
                      className="px-5 py-4 text-sm font-semibold text-slate-800 sm:px-6"
                    >
                      {role.name}
                    </th>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {role.guard}
                      </span>
                    </td>
                    <td className="max-w-[440px] px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {role.permissions.slice(0, 4).map((permission) => (
                          <span
                            key={permission}
                            className="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700"
                          >
                            {permission}
                          </span>
                        ))}
                        {role.permissions.length > 4 && (
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                            +{role.permissions.length - 4} more
                          </span>
                        )}
                        {role.permissions.length === 0 && (
                          <span className="text-xs text-slate-400">
                            No permissions
                          </span>
                        )}
                      </div>
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex justify-end gap-1">
                          {canEdit && (
                            <button
                              type="button"
                              aria-label={`Edit ${role.name}`}
                              disabled={isMutating || deletingRoleId !== null}
                              onClick={() => void openEditEditor(role)}
                              className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-40"
                            >
                              <Pencil size={16} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              aria-label={`Delete ${role.name}`}
                              disabled={deletingRoleId !== null || isSaving}
                              onClick={() => void handleDeleteRole(role)}
                              className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                            >
                              {deletingRoleId === role.id ? (
                                <LoaderCircle
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-start gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-xs leading-5 text-slate-500 sm:px-6">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-indigo-500" />
          Role assignments are managed from the{" "}
          <Link href="/users" className="font-medium text-indigo-600">
            users page
          </Link>
          .
        </div>
      </section>

      {isCatalogOpen &&
        (isCatalogLoading ? (
          <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            <LoaderCircle size={17} className="animate-spin" />
            Loading grouped permissions...
          </div>
        ) : catalogError ? (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            {catalogError}
          </div>
        ) : (
          permissionGroups && <PermissionCatalog groups={permissionGroups} />
        ))}

      {editor && (
        <RoleEditorDialog
          key={`${editor.mode}-${editor.roleId ?? "new"}`}
          mode={editor.mode}
          name={editor.name}
          selectedPermissionIds={editor.permissionIds}
          permissionGroups={editor.permissionGroups}
          busy={isSaving}
          error={editorError}
          onClose={() => {
            if (!isSaving) setEditor(null);
          }}
          onSave={handleSaveRole}
        />
      )}
    </main>
  );
}
