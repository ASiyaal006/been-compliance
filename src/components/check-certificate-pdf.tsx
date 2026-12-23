"use client";

import { useRef, useState } from "react";
import { checkCertificatePdf } from "@/actions/certificates";

type State =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "match" }
  | { kind: "mismatch" }
  | { kind: "error"; message: string };

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Hashes a PDF in the browser and compares the fingerprint with the original. The file never leaves the device. */
export function CheckCertificatePdf({ code }: { code: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setState({ kind: "error", message: "That file is too large to be a Been Compliance certificate." });
      return;
    }
    setState({ kind: "busy" });
    try {
      const hash = toHex(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
      const res = await checkCertificatePdf(code, hash);
      if (!res.ok) setState({ kind: "error", message: res.error });
      else setState({ kind: res.matched ? "match" : "mismatch" });
    } catch {
      setState({ kind: "error", message: "The file could not be checked. Try again." });
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="check-pdf-heading">
      <h2 id="check-pdf-heading" className="text-sm font-bold uppercase tracking-wide text-[#002147]">
        Check a PDF
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Have a PDF copy of this certificate? Choose it to confirm it matches the original exactly. The file stays on your
        device; only its fingerprint is checked.
      </p>
      <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#00306a]">
        {state.kind === "busy" ? "Checking…" : "Choose PDF"}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          disabled={state.kind === "busy"}
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </label>
      <div aria-live="polite" className="mt-3 text-sm">
        {state.kind === "match" ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-medium text-emerald-900">
            ✓ Match. This PDF is the original certificate, unchanged.
          </p>
        ) : null}
        {state.kind === "mismatch" ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-medium text-red-900">
            ✕ No match. This file is not the certificate Been Compliance issued, or it has been changed. Rely on this page,
            not the file.
          </p>
        ) : null}
        {state.kind === "error" ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">{state.message}</p>
        ) : null}
      </div>
    </section>
  );
}
