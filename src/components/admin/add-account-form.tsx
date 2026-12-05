"use client";

import { useActionState, useState } from "react";
import { createAccount } from "@/app/admin/actions";
import { Field, Select } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";

export function AddAccountForm({ kind }: { kind: "admin" | "user" }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(createAccount, undefined);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <PlusIcon className="size-4" /> {kind === "admin" ? "Add admin" : "Add user"}
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <form
        action={action}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md animate-fade-up space-y-4 rounded-3xl bg-ink-800 p-7 ring-1 ring-white/10"
      >
        <h2 className="text-xl font-bold text-white">{kind === "admin" ? "Add an admin" : "Add a user"}</h2>
        <p className="-mt-2 text-sm text-ink-400">
          {kind === "admin"
            ? "Admins can sign in to this panel with the permissions of their role."
            : "Creates a customer account and emails them an invitation to set a password."}
        </p>
        <input type="hidden" name="kind" value={kind} />
        <Field label="Full name" name="name" required />
        <Field label="Email" name="email" type="email" required />
        {kind === "admin" ? (
          <Select label="Role" name="role" options={["Content Manager", "Finance Manager", "Customer Support", "Marketing Manager", "Super Admin"]} />
        ) : (
          <Select label="Plan" name="plan" options={["Free", "Standard", "Premium"]} />
        )}
        {state?.error && <p role="alert" className="rounded-xl bg-gold-500/10 p-3 text-sm text-gold-300">{state.error}</p>}
        {state?.ok && <p role="status" className="rounded-xl bg-mint-500/10 p-3 text-sm text-mint-500">{state.message}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="md" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" size="md" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </div>
  );
}
