"use client";

import { useState, useTransition } from "react";
import {
  deleteAccount,
  deleteTitle,
  deleteUpload,
  setTitleHidden,
  updateAccount,
  type ActionResult,
} from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const btn = "rounded-lg px-2 py-1 text-xs transition hover:bg-white/5 disabled:opacity-40";

/** Runs a server action from a button and shows its error (success re-renders the page). */
function useRunner() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<ActionResult>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setError(null);
    start(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error);
    });
  };
  return { pending, error, run };
}

function ErrorText({ error }: { error: string | null }) {
  return error ? <span role="alert" className="block max-w-56 text-xs text-ruby-500">{error}</span> : null;
}

/** Hide / Show and Delete for a catalogue title. */
export function TitleActions({ id, kind, title, hidden }: { id: string; kind: "movie" | "series"; title: string; hidden: boolean }) {
  const { pending, error, run } = useRunner();
  const fromDb = id.startsWith("db-");
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <span className="inline-flex gap-1">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => setTitleHidden(id, kind, !hidden))}
          className={cn(btn, "text-ink-300 hover:text-white")}
        >
          {hidden ? "Show" : "Hide"}
        </button>
        {fromDb && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => deleteTitle(id, kind), `Delete “${title}” permanently? Its video and poster files are removed from storage too.`)}
            className={cn(btn, "text-ruby-500 hover:bg-ruby-500/10")}
          >
            {pending ? "…" : "Delete"}
          </button>
        )}
      </span>
      <ErrorText error={error} />
    </span>
  );
}

/** Suspend / Reinstate and Delete for a customer account. */
export function UserActions({ id, name, status }: { id: string; name: string; status: string }) {
  const { pending, error, run } = useRunner();
  const suspended = status === "Suspended";
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <span className="inline-flex gap-1">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => updateAccount(id, { status: suspended ? "ACTIVE" : "SUSPENDED" }))}
          className={cn(btn, suspended ? "text-mint-500" : "text-ink-300 hover:text-white")}
        >
          {suspended ? "Reinstate" : "Suspend"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => deleteAccount(id), `Delete ${name}'s account permanently?`)}
          className={cn(btn, "text-ruby-500 hover:bg-ruby-500/10")}
        >
          Delete
        </button>
      </span>
      <ErrorText error={error} />
    </span>
  );
}

const ROLES = ["Super Admin", "Content Manager", "Finance Manager", "Customer Support", "Marketing Manager"];

/** Change role and Remove for a staff account. */
export function StaffActions({ id, name, role }: { id: string; name: string; role: string }) {
  const { pending, error, run } = useRunner();
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <span className="inline-flex items-center gap-1">
        <select
          aria-label={`Role for ${name}`}
          defaultValue={role}
          disabled={pending}
          onChange={(e) => {
            const next = e.target.value;
            run(() => updateAccount(id, { role: next }));
          }}
          className="h-7 rounded-lg bg-ink-900 px-2 text-xs text-ink-100 ring-1 ring-white/10"
        >
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </select>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => deleteAccount(id), `Remove ${name} as an admin? Their staff account is deleted.`)}
          className={cn(btn, "text-ruby-500 hover:bg-ruby-500/10")}
        >
          Remove
        </button>
      </span>
      <ErrorText error={error} />
    </span>
  );
}

/** Delete an uploaded file from storage. */
export function UploadActions({ url, name }: { url: string; name: string }) {
  const { pending, error, run } = useRunner();
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => deleteUpload(url), `Delete ${name} from storage permanently?`)}
        className={cn(btn, "text-ruby-500 hover:bg-ruby-500/10")}
      >
        {pending ? "Deleting…" : "Delete"}
      </button>
      <ErrorText error={error} />
    </span>
  );
}
