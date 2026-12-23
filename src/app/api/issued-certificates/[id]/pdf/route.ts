import { NextResponse } from "next/server";
import { ISSUED_CERTIFICATES_BUCKET } from "@/lib/certificates/issue";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Downloads the issued certificate PDF, exactly as fingerprinted at issue, through a short-lived link.
 * Signed-in users only, and only for certificates on bookings they can see.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid certificate." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to download this certificate." }, { status: 401 });
  }

  // RLS limits this to certificates the user can see.
  const { data: cert } = await supabase.from("issued_certificates").select("code, pdf_path").eq("id", id).maybeSingle();
  if (!cert?.pdf_path) {
    return NextResponse.json({ error: "No PDF is stored for this certificate." }, { status: 404 });
  }

  const { data: signed, error } = await createSupabaseAdmin()
    .storage.from(ISSUED_CERTIFICATES_BUCKET)
    .createSignedUrl(cert.pdf_path, 60, { download: `Been Compliance certificate ${cert.code}.pdf` });
  if (error || !signed) {
    return NextResponse.json({ error: "Could not open the certificate." }, { status: 404 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
