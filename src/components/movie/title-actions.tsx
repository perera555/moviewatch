"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { CheckIcon, PlusIcon, SparkIcon } from "@/components/ui/icons";
import { subscribe, watchlist, type SavedTitle } from "@/lib/watchlist-store";

export function WatchlistButton({ title }: { title: SavedTitle }) {
  const saved = useSyncExternalStore(
    subscribe,
    () => watchlist.has(title.id),
    () => false,
  );
  return (
    <Button
      variant="secondary"
      size="lg"
      onClick={() => watchlist.toggle(title)}
      aria-pressed={saved}
    >
      {saved ? <CheckIcon className="size-5 text-mint-500" /> : <PlusIcon className="size-5" />}
      {saved ? "In watchlist" : "Watchlist"}
    </Button>
  );
}

export function RequestTitleButton({ titleId, name }: { titleId: string; name: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function request() {
    setState("sending");
    try {
      const res = await fetch("/api/title-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ titleId, title: name }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <Button size="lg" onClick={request} disabled={state === "sending" || state === "done"}>
      {state === "done" ? <CheckIcon className="size-5" /> : <SparkIcon className="size-5" />}
      {state === "done" ? "Request sent" : state === "sending" ? "Sending…" : state === "error" ? "Try again" : "Request this title"}
    </Button>
  );
}
