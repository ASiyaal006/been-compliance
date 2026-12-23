import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/company";

/** Frame for the public verification pages: brand, official-address warning, sign-up footer. */
export function VerifyShell({ host, children }: { host: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 text-center">
        <Link href="/" className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#002147]">
          Been Compliance
        </Link>
        <p className="mt-1 text-xs text-slate-muted">Certificate verification</p>
      </header>

      <main className="flex flex-1 flex-col gap-5">{children}</main>

      <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-[11px] leading-relaxed text-slate-600">
        Make sure the address bar shows <strong className="font-semibold text-[#002147]">{host}</strong>. A forged
        certificate can carry a QR code that opens a look-alike page.
      </p>

      <footer className="mt-6 border-t border-slate-200 pt-5 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#002147]">✓ Verified by Been Compliance</p>
        <p className="mx-auto mt-3 max-w-xs text-sm text-slate-600">
          Checking suppliers&apos; inspection reports? Get UK goods-in and factory inspections with reports anyone can verify.
        </p>
        <Link
          href="/quote?source=verify"
          className="mt-3 inline-flex items-center rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#00306a]"
        >
          Talk to Been Compliance
        </Link>
        <p className="mt-4 text-[10px] text-slate-400">
          Questions or a suspected forgery: <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
        </p>
      </footer>
    </div>
  );
}

/** Type-the-code form. Works without JavaScript: a GET to /v, which redirects to the certificate. */
export function CodeLookupForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action="/v" method="get" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <label htmlFor="code" className="text-sm font-bold uppercase tracking-wide text-[#002147]">
        Enter a certificate code
      </label>
      <p className="mt-1 text-sm text-slate-600">It&apos;s printed under the QR code, for example BC-7K4MQ-9Q2XW.</p>
      <div className="mt-3 flex gap-2">
        <input
          id="code"
          name="code"
          defaultValue={defaultValue}
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="BC-XXXXX-XXXXX"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-base uppercase text-[#002147] focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/20"
        />
        <button type="submit" className="shrink-0 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00306a]">
          Check
        </button>
      </div>
    </form>
  );
}
