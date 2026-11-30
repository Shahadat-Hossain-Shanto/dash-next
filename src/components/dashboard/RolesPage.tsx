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
  Search,
  ShieldCheck,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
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

function PermissionCatalog({
  groups,
  loading,
  error,
  onClose,
  onRetry,
}: {
  groups: PermissionGroup[] | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="permission-catalog-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-950/20"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">
              Access management
            </p>
            <h2
              id="permission-catalog-title"
              className="mt-1 text-lg font-semibold text-slate-900"
            >
              Permission catalog
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse available permissions grouped by workspace area.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close permission catalog"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
              <LoaderCircle size={17} className="animate-spin" />
              Loading grouped permissions...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-center">
              <p role="alert" className="text-sm text-rose-700">
                {error}
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 text-sm font-semibold text-rose-700 underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {groups?.map((group) => (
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
                        <div className="mt-2 flex flex-wrap gap-2">
                          {category.permissions.map((permission) => (
                            <span
                              key={permission.id}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                            >
                              <span className="font-medium text-slate-700">
                                {permission.permission_type ?? permission.name}
                              </span>
                              {permission.permission_type && (
                                <span className="text-slate-400">
                                  {permission.name}
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function RolesPage() {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const canCreate = permissions.includes("api.role.create");
  const canEdit = permissions.includes("api.role.edit");
  const canDelete = permissions.includes("api.role.destroy");

  const [roles, setRoles] = useState<Role[]>([]);
  const [search, setSearch] = useState("");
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
    const confirmation = await Swal.fire({
      title: `Delete "${role.name}"?`,
      text: "This role and its permission assignments will be permanently removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete role",
      cancelButtonText: "Keep role",
      reverseButtons: true,
      focusCancel: true,
      buttonsStyling: false,
      customClass: {
        popup: "rounded-2xl",
        title: "text-slate-900",
        htmlContainer: "text-slate-500",
        confirmButton:
          "rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700",
        cancelButton:
          "mr-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50",
      },
    });

    if (!confirmation.isConfirmed) return;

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

  async function retryPermissionCatalog() {
    setIsCatalogLoading(true);
    setCatalogError(null);
    try {
      const groups = await rolesApi.permissions();
      setPermissionGroups(groups);
    } catch (error) {
      setCatalogError(getErrorMessage(error));
    } finally {
      setIsCatalogLoading(false);
    }
  }

  const filteredRoles = roles.filter((role) => {
    const query = search.trim().toLowerCase();
    return (
      !query ||
      role.name.toLowerCase().includes(query) ||
      role.permissions.some((permission) =>
        permission.toLowerCase().includes(query),
      )
    );
  });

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
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100">
              <Search size={15} className="text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search roles or permissions"
                aria-label="Search roles or permissions"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 sm:w-52"
              />
            </label>
            <button
              type="button"
              onClick={() => void reloadRoles()}
              disabled={isLoading}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={isLoading ? "animate-spin" : undefined}
              />
              Refresh
            </button>
          </div>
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
                {filteredRoles.map((role) => (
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
            {filteredRoles.length === 0 && roles.length > 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                No roles or permissions match “{search}”.
              </p>
            )}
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

      {isCatalogOpen && (
        <PermissionCatalog
          groups={permissionGroups}
          loading={isCatalogLoading}
          error={catalogError}
          onClose={() => setIsCatalogOpen(false)}
          onRetry={() => void retryPermissionCatalog()}
        />
      )}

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
