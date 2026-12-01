"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { HealthResponseSchema } from "@buildemics/shared";

type Status = "checking" | "connected" | "offline";

export function ApiStatus() {
  const [status, setStatus] = useState<Status>("checking");
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  const checkApi = useCallback(async () => {
    setStatus("checking");
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const response = await fetch(`${baseUrl}/health`, { cache: "no-store" });
      if (!response.ok) throw new Error("API request failed");
      const payload: unknown = await response.json();
      HealthResponseSchema.parse(payload);
      setStatus("connected");
      setCheckedAt(new Date().toLocaleTimeString());
    } catch {
      setStatus("offline");
      setCheckedAt(null);
    }
  }, []);

  useEffect(() => {
    void checkApi();
  }, [checkApi]);

  const statusCopy = {
    checking: "Checking the API…",
    connected: "API connected",
    offline: "API unavailable",
  } satisfies Record<Status, string>;

  const statusColor = {
    checking: "bg-amber-500",
    connected: "bg-emerald-600",
    offline: "bg-rose-600",
  } satisfies Record<Status, string>;

  return (
    <aside aria-live="polite" className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-lavender text-spark">
          <Activity aria-hidden="true" size={19} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-ink">Service connection</h2>
          <p className="mt-0.5 text-xs text-ink/55">Web app ↔ Express API</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <span aria-hidden="true" className={`size-2 rounded-full ${statusColor[status]}`} />
          {statusCopy[status]}
        </p>
        <button
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-ink/15 px-3 text-sm font-medium text-ink transition-colors hover:bg-chalk disabled:cursor-wait disabled:opacity-60"
          disabled={status === "checking"}
          onClick={() => void checkApi()}
          type="button"
        >
          <RefreshCw aria-hidden="true" className={status === "checking" ? "animate-spin" : ""} size={15} />
          Check again
        </button>
      </div>
      <p className="mt-3 min-h-5 text-xs text-ink/55">
        {checkedAt ? `Last checked at ${checkedAt}` : "The API runs locally at http://localhost:4000."}
      </p>
    </aside>
  );
}
