"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setShowInspectorNames } from "@/actions/certificates";

export function InspectorNamesToggle({ initial }: { initial: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function toggle() {
    const next = !on;
    setError(null);
    start(async () => {
      const res = await setShowInspectorNames(next);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setOn(next);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-[#002147]">Show inspector names</p>
        <p className="text-sm text-slate-muted">
          On the public verification page and on new certificate PDFs. Names are personal data, so you can turn this off.
        </p>
        {error ? <p className="mt-1 text-sm text-amber-800">{error}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={toggle}
        disabled={pending}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${on ? "bg-emerald-600" : "bg-slate-300"}`}
      >
        <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-6" : "translate-x-1"}`} />
        <span className="sr-only">Show inspector names</span>
      </button>
    </div>
  );
}
