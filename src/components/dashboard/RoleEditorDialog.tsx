"use client";

import { useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import type { PermissionGroup } from "@/lib/roles-api";

type RoleEditorDialogProps = {
  mode: "create" | "edit";
  name: string;
  selectedPermissionIds: number[];
  permissionGroups: PermissionGroup[];
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (name: string, permissionIds: number[]) => Promise<void>;
};

function categoryPermissionIds(group: PermissionGroup) {
  return group.categories.flatMap((category) =>
    category.permissions.map((permission) => permission.id),
  );
}

export default function RoleEditorDialog({
  mode,
  name: initialName,
  selectedPermissionIds,
  permissionGroups,
  busy,
  error,
  onClose,
  onSave,
}: RoleEditorDialogProps) {
  const [name, setName] = useState(initialName);
  const [selectedIds, setSelectedIds] = useState(
    () => new Set(selectedPermissionIds),
  );
  const [selectionError, setSelectionError] = useState<string | null>(null);

  function togglePermissions(ids: number[], checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
    setSelectionError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const permissionIds = [...selectedIds];
    if (permissionIds.length === 0) {
      setSelectionError("Select at least one permission for this role.");
      return;
    }
    await onSave(name.trim(), permissionIds);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-editor-title"
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-950/20"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">
              Access management
            </p>
            <h2
              id="role-editor-title"
              className="mt-1 text-lg font-semibold text-slate-900"
            >
              {mode === "create" ? "Create role" : "Edit role"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a name and permissions for this API role.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close role editor"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
              >
                {error}
              </p>
            )}
            {selectionError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
              >
                {selectionError}
              </p>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Role name
              </span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={255}
                placeholder="e.g. Support manager"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </label>

            <div>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Permissions
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedIds.size} selected
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {permissionGroups.map((group) => {
                  const groupIds = categoryPermissionIds(group);
                  const groupSelected =
                    groupIds.length > 0 &&
                    groupIds.every((id) => selectedIds.has(id));

                  return (
                    <section
                      key={group.name}
                      className="overflow-hidden rounded-xl border border-slate-200"
                    >
                      <div className="flex items-center justify-between gap-3 bg-slate-50 px-4 py-3">
                        <h4 className="text-sm font-semibold text-slate-800">
                          {group.name}
                        </h4>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-indigo-700">
                          <input
                            type="checkbox"
                            checked={groupSelected}
                            onChange={(event) =>
                              togglePermissions(groupIds, event.target.checked)
                            }
                            className="size-4 rounded border-slate-300 accent-indigo-600"
                          />
                          Select group
                        </label>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {group.categories.map((category) => {
                          const categoryIds = category.permissions.map(
                            (permission) => permission.id,
                          );
                          const categorySelected =
                            categoryIds.length > 0 &&
                            categoryIds.every((id) => selectedIds.has(id));

                          return (
                            <div key={category.name} className="px-4 py-3.5">
                              <label className="mb-2 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <input
                                  type="checkbox"
                                  checked={categorySelected}
                                  onChange={(event) =>
                                    togglePermissions(
                                      categoryIds,
                                      event.target.checked,
                                    )
                                  }
                                  className="size-3.5 rounded border-slate-300 accent-indigo-600"
                                />
                                {category.name}
                              </label>
                              <div className="flex flex-wrap gap-2">
                                {category.permissions.map((permission) => (
                                  <label
                                    key={permission.id}
                                    className="inline-flex min-w-[190px] cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2 hover:border-indigo-200 hover:bg-indigo-50/50"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedIds.has(permission.id)}
                                      onChange={(event) =>
                                        togglePermissions(
                                          [permission.id],
                                          event.target.checked,
                                        )
                                      }
                                      className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-indigo-600"
                                    />
                                    <span className="min-w-0">
                                      <span className="block text-sm font-medium text-slate-700">
                                        {permission.permission_type ??
                                          permission.name}
                                      </span>
                                      {permission.permission_type && (
                                        <span className="mt-0.5 block break-all text-[11px] text-slate-400">
                                          {permission.name}
                                        </span>
                                      )}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 sm:px-7">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="h-9 rounded-lg border border-slate-200 px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check size={15} />
              {busy
                ? "Saving..."
                : mode === "create"
                  ? "Create role"
                  : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
