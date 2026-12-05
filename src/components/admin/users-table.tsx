"use client";

import { useMemo, useState } from "react";
import { StatusPill, Table, Td } from "@/components/admin/admin-ui";
import type { AdminUser } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

export function UsersTable({ users }: { users: AdminUser[] }) {
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState("All");
  const [status, setStatus] = useState("All");

  const rows = useMemo(
    () =>
      users.filter(
        (u) =>
          (plan === "All" || u.plan === plan) &&
          (status === "All" || u.status === status) &&
          (!q || `${u.name} ${u.email} ${u.id}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [users, q, plan, status],
  );

  const chip = (active: boolean) =>
    cn("rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition", active ? "bg-gold-500 text-ink-950 ring-gold-500" : "text-ink-300 ring-white/10 hover:text-white");

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email or ID…"
          aria-label="Search users"
          className="h-10 w-full rounded-xl bg-ink-900/80 px-4 text-sm text-white ring-1 ring-white/10 focus:ring-gold-500/60 focus:outline-none sm:w-72"
        />
        <div className="flex flex-wrap gap-1.5">
          {["All", "Free", "Standard", "Premium"].map((p) => (
            <button key={p} type="button" onClick={() => setPlan(p)} className={chip(plan === p)}>{p}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", "Active", "Pending", "Suspended"].map((s) => (
            <button key={s} type="button" onClick={() => setStatus(s)} className={chip(status === s)}>{s === "All" ? "Any status" : s}</button>
          ))}
        </div>
        <span className="ml-auto text-xs text-ink-400">{rows.length} of {users.length}</span>
      </div>
      <Table head={["User", "Plan", "Status", "Country", "Profiles", "Devices", "Watch hrs", "Joined", "Last active", ""]}>
        {rows.map((u) => (
          <tr key={u.id} className="hover:bg-white/[0.02]">
            <Td>
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-gold-500/50 to-ink-700 text-xs font-bold text-white">
                  {u.name.split(" ").map((p) => p[0]).join("")}
                </span>
                <div>
                  <p className="font-medium text-white">{u.name}</p>
                  <p className="text-xs text-ink-400">{u.email}</p>
                </div>
              </div>
            </Td>
            <Td>{u.plan}</Td>
            <Td><StatusPill status={u.status} /></Td>
            <Td>{u.country}</Td>
            <Td>{u.profiles}</Td>
            <Td>{u.devices}</Td>
            <Td>{u.watchHours}</Td>
            <Td className="text-ink-400">{u.joined}</Td>
            <Td className="text-ink-400">{u.lastActive}</Td>
            <Td>
              <button type="button" className="rounded-lg px-2 py-1 text-xs text-ink-300 hover:bg-white/5 hover:text-ruby-500">
                {u.status === "Suspended" ? "Reinstate" : "Suspend"}
              </button>
            </Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
