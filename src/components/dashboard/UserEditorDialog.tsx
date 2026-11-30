"use client";

import { useState, type FormEvent } from "react";
import { UserRound, X } from "lucide-react";
import type {
  UserEditRecord,
  UserFormValues,
  UserRoleOption,
} from "@/lib/users-api";

type UserEditorDialogProps = {
  mode: "create" | "edit";
  user?: UserEditRecord;
  roles: UserRoleOption[];
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (values: UserFormValues) => Promise<void>;
};

export default function UserEditorDialog({
  mode,
  user,
  roles,
  busy,
  error,
  onClose,
  onSave,
}: UserEditorDialogProps) {
  const [values, setValues] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    mobile: user?.mobile ?? "",
    department: user?.department ?? "",
    role_id: user?.role_id ? String(user.role_id) : "",
    password: "",
    password_confirmation: "",
  });
  const [formError, setFormError] = useState<string | null>(null);

  function update(
    field: keyof typeof values,
    value: string,
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (values.password !== values.password_confirmation) {
      setFormError("The password and confirmation do not match.");
      return;
    }
    if (mode === "create" && !values.password) {
      setFormError("A password is required for a new user.");
      return;
    }

    await onSave({
      ...values,
      role_id: Number(values.role_id),
    });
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
        aria-labelledby="user-editor-title"
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-950/20"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <UserRound size={19} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">
                User management
              </p>
              <h2
                id="user-editor-title"
                className="mt-1 text-lg font-semibold text-slate-900"
              >
                {mode === "create" ? "Create user" : "Edit user"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {mode === "create"
                  ? "Add a user and assign their workspace role."
                  : "Update profile details, access role, or password."}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close user editor"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
              >
                {error}
              </p>
            )}
            {formError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
              >
                {formError}
              </p>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Full name
              </span>
              <input
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                required
                maxLength={100}
                autoComplete="name"
                placeholder="e.g. Taylor Smith"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Email address
              </span>
              <input
                type="email"
                value={values.email}
                onChange={(event) => update("email", event.target.value)}
                required
                maxLength={255}
                autoComplete="email"
                placeholder="name@company.com"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Mobile <span className="font-normal text-slate-400">optional</span>
                </span>
                <input
                  type="tel"
                  value={values.mobile}
                  onChange={(event) => update("mobile", event.target.value)}
                  maxLength={20}
                  autoComplete="tel"
                  placeholder="+1 555 000 0000"
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Department <span className="font-normal text-slate-400">optional</span>
                </span>
                <input
                  value={values.department}
                  onChange={(event) => update("department", event.target.value)}
                  maxLength={100}
                  placeholder="e.g. Product"
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Workspace role
              </span>
              <select
                value={values.role_id}
                onChange={(event) => update("role_id", event.target.value)}
                required
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="">Select a role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password
                  {mode === "edit" && (
                    <span className="ml-1 font-normal text-slate-400">
                      optional
                    </span>
                  )}
                </span>
                <input
                  type="password"
                  value={values.password}
                  onChange={(event) => update("password", event.target.value)}
                  required={mode === "create"}
                  autoComplete="new-password"
                  placeholder={
                    mode === "edit" ? "Leave blank to keep current" : "Set a password"
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Confirm password
                  {mode === "edit" && (
                    <span className="ml-1 font-normal text-slate-400">
                      optional
                    </span>
                  )}
                </span>
                <input
                  type="password"
                  value={values.password_confirmation}
                  onChange={(event) =>
                    update("password_confirmation", event.target.value)
                  }
                  required={mode === "create" || Boolean(values.password)}
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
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
              className="h-9 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy
                ? "Saving..."
                : mode === "create"
                  ? "Create user"
                  : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
