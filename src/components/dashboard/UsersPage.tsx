"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, LoaderCircle, Plus, X } from "lucide-react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { AuthApiError } from "@/lib/auth-api";
import { useAuth } from "@/components/auth/AuthProvider";
import UserDirectorySummary from "@/components/dashboard/UserDirectorySummary";
import UserEditorDialog from "@/components/dashboard/UserEditorDialog";
import UserTable from "@/components/dashboard/UserTable";
import {
  type UserEditRecord,
  type UserFormValues,
  type UserRecord,
  type UserRoleOption,
  type UserPayload,
  usersApi,
} from "@/lib/users-api";

type UserEditor = {
  mode: "create" | "edit";
  user?: UserEditRecord;
  roles: UserRoleOption[];
};

function getErrorMessage(error: unknown) {
  if (error instanceof AuthApiError && error.errors) {
    const firstError = Object.values(error.errors).flat()[0];
    if (firstError) return firstError;
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const permissions = currentUser?.permissions ?? [];
  const canCreate = permissions.includes("api.user.create");
  const canEdit = permissions.includes("api.user.edit");
  const canDelete = permissions.includes("api.user.destroy");

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editor, setEditor] = useState<UserEditor | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [isEditorLoading, setIsEditorLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);

  const reloadUsers = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setUsers(await usersApi.list());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void usersApi
      .list()
      .then((result) => {
        if (active) setUsers(result);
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

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return users;
    return users.filter((user) =>
      [
        user.name,
        user.email,
        user.role,
        user.department ?? "",
        user.mobile ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query, users]);

  async function openCreateEditor() {
    setActionError(null);
    setEditorError(null);
    setIsEditorLoading(true);
    try {
      const roles = await usersApi.roles();
      if (roles.length === 0) {
        setActionError("Create an API role before adding a user.");
        return;
      }
      setEditor({ mode: "create", roles });
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsEditorLoading(false);
    }
  }

  async function openEditEditor(selectedUser: UserRecord) {
    setActionError(null);
    setEditorError(null);
    setIsEditorLoading(true);
    try {
      const details = await usersApi.edit(selectedUser.id);
      setEditor({ mode: "edit", user: details.user, roles: details.roles });
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsEditorLoading(false);
    }
  }

  async function handleSave(values: UserFormValues) {
    if (!editor) return;
    setIsSaving(true);
    setEditorError(null);
    const payload: UserPayload = {
      name: values.name.trim(),
      email: values.email.trim(),
      mobile: values.mobile.trim() || null,
      department: values.department.trim() || null,
      role_id: values.role_id,
    };

    if (editor.mode === "create" || values.password) {
      payload.password = values.password;
      payload.password_confirmation = values.password_confirmation;
    }

    try {
      if (editor.mode === "create") {
        await usersApi.create(payload);
        setNotice("User created successfully.");
      } else if (editor.user) {
        await usersApi.update(editor.user.id, payload);
        setNotice("User updated successfully.");
      }
      setEditor(null);
      setActionError(null);
      setQuery("");
      await reloadUsers();
    } catch (error) {
      setEditorError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(selectedUser: UserRecord) {
    const confirmation = await Swal.fire({
      title: `Delete ${selectedUser.name}?`,
      text: "This user and their workspace access will be permanently removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete user",
      cancelButtonText: "Keep user",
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

    setDeletingUserId(selectedUser.id);
    setActionError(null);
    setNotice(null);
    try {
      await usersApi.remove(selectedUser.id);
      setNotice(`${selectedUser.name} was deleted.`);
      await reloadUsers();
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setDeletingUserId(null);
    }
  }

  const isMutating = isEditorLoading || isSaving;

  return (
    <>
      <main>
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
              <BriefcaseBusiness size={14} />
              People & access
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
              Users
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Manage user profiles and their workspace role assignments.
            </p>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={() => void openCreateEditor()}
              disabled={isMutating}
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              {isEditorLoading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              Create user
            </button>
          )}
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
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
            {notice}
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setNotice(null)}
              className="ml-auto rounded p-0.5 hover:bg-emerald-100"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <UserDirectorySummary users={users} />
        <UserTable
          users={users}
          filteredUsers={filteredUsers}
          query={query}
          onQueryChange={setQuery}
          isLoading={isLoading}
          error={loadError}
          canEdit={canEdit}
          canDelete={canDelete}
          busyUserId={deletingUserId}
          onEdit={(selectedUser) => void openEditEditor(selectedUser)}
          onDelete={(selectedUser) => void handleDelete(selectedUser)}
          onRetry={() => void reloadUsers()}
        />
      </main>
      {editor && (
        <UserEditorDialog
          key={`${editor.mode}-${editor.user?.id ?? "new"}`}
          mode={editor.mode}
          user={editor.user}
          roles={editor.roles}
          busy={isSaving}
          error={editorError}
          onClose={() => {
            if (!isSaving) setEditor(null);
          }}
          onSave={handleSave}
        />
      )}
    </>
  );
}
