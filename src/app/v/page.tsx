import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { normalizeCertificateCode } from "@/lib/certificates/code";
import { getVerifyOrigin, verifyPath } from "@/lib/certificates/verify-url";
import { CodeLookupForm, VerifyShell } from "@/components/verify-shell";

export const metadata: Metadata = {
  title: "Verify a certificate · Been Compliance",
  description: "Check that a Been Compliance inspection certificate is genuine and current.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ code?: string }> };

export default async function VerifyLookupPage({ searchParams }: Props) {
  const { code: typed } = await searchParams;
  const code = typed ? normalizeCertificateCode(typed) : null;
  // Any well-formed code goes to its page, which says "not found" the same way for every unknown code.
  if (code) redirect(verifyPath(code));

  return (
    <VerifyShell host={getVerifyOrigin().replace(/^https?:\/\//, "")}>
      {typed ? (
        <p className="rounded-2xl bg-slate-700 px-6 py-6 text-center text-white" role="alert">
          <span className="block text-xl font-bold">Certificate not found</span>
          <span className="mt-2 block text-sm text-white/85">Check the code and try again.</span>
        </p>
      ) : null}
      <CodeLookupForm defaultValue={typed} />
    </VerifyShell>
  );
}
