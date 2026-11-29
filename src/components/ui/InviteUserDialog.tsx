import { Mail, Users, X } from "lucide-react";
import type { FormEvent } from "react";
import type { NewUserDetails } from "@/types/user";

type InviteUserDialogProps = {
  open: boolean;
  onClose: () => void;
  onInvite: (details: NewUserDetails) => void;
};

export default function InviteUserDialog({
  open,
  onClose,
  onInvite,
}: InviteUserDialogProps) {
  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onInvite({
      name: String(formData.get("name")).trim(),
      email: String(formData.get("email")).trim(),
      role: String(formData.get("role")),
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl shadow-slate-950/20"
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users size={19} />
            </div>
            <h2 id="invite-title" className="text-lg font-semibold text-slate-900">
              Invite a team member
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              They’ll receive an email to join your workspace.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close invite dialog"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Full name
            </span>
            <input
              name="name"
              required
              autoFocus
              placeholder="e.g. Taylor Smith"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Email address
            </span>
            <input
              name="email"
              type="email"
              required
              placeholder="name@company.com"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Workspace role
            </span>
            <select
              name="role"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            >
              <option>Member</option>
              <option>Workspace admin</option>
              <option>Viewer</option>
              <option>Billing admin</option>
            </select>
          </label>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-slate-200 px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Mail size={15} />
              Send invite
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
