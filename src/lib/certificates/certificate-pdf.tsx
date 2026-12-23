import "server-only";

import { Document, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { CONTACT_LINE, REGISTERED_OFFICE } from "@/lib/company";
import type { ProductCertificateDetails } from "@/lib/certificates/status";

const navy = "#002147";
const slate = "#475569";

const s = StyleSheet.create({
  page: { paddingTop: 36, paddingHorizontal: 44, paddingBottom: 60, fontFamily: "Helvetica", fontSize: 10, color: navy, lineHeight: 1.4 },
  top: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 3, borderBottomColor: navy, paddingBottom: 12 },
  wordmark: { fontSize: 11, fontFamily: "Helvetica-Bold", letterSpacing: 3 },
  title: { fontSize: 19, fontFamily: "Helvetica-Bold", marginTop: 10, lineHeight: 1.25 },
  subtitle: { fontSize: 10, color: slate, marginTop: 6 },
  qrBox: { width: 104, alignItems: "center" },
  // 80pt is about 2.8 cm, comfortably over the 2 cm needed to scan at arm's length.
  qr: { width: 80, height: 80 },
  code: { fontFamily: "Courier-Bold", fontSize: 10, marginTop: 4 },
  verifyLine: { fontSize: 7.5, color: slate, textAlign: "center", marginTop: 2 },
  result: { marginTop: 18, borderWidth: 2, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  resultLabel: { fontSize: 9, fontFamily: "Helvetica-Bold", letterSpacing: 1.5, color: slate },
  resultValue: { fontSize: 24, fontFamily: "Helvetica-Bold" },
  section: { marginTop: 18 },
  sectionTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", letterSpacing: 1.5, marginBottom: 6 },
  row: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#e2e8f0", paddingVertical: 5 },
  key: { width: "36%", color: slate },
  value: { width: "64%", fontFamily: "Helvetica-Bold" },
  note: { marginTop: 18, fontSize: 8.5, color: slate },
  footer: { position: "absolute", bottom: 26, left: 44, right: 44, fontSize: 7.5, color: slate, borderTopWidth: 1, borderTopColor: "#e2e8f0", paddingTop: 6 },
});

function formatUk(ymd: string | null): string {
  const m = ymd ? /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd) : null;
  if (!m) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))),
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={s.row}>
      <Text style={s.key}>{k}</Text>
      <Text style={s.value}>{v}</Text>
    </View>
  );
}

export type CertificatePdfInput = {
  code: string;
  version: number;
  previousCode: string | null;
  issuedAt: Date;
  verifyUrl: string;
  verifyHostPath: string;
  details: ProductCertificateDetails;
  showInspectorName: boolean;
};

export async function renderProductCertificatePdf(input: CertificatePdfInput): Promise<Buffer> {
  const { details: d } = input;
  const qr = await QRCode.toDataURL(input.verifyUrl, { errorCorrectionLevel: "M", margin: 1, width: 360 });
  const passed = d.result === "Pass";
  const found = d.defectsFound;
  const totalDefects = found.Critical + found.Major + found.Minor;
  const place = [d.factoryTown, d.factoryCountry].filter(Boolean).join(", ");

  const doc = (
    <Document title={`Certificate ${input.code}`} author="Been Compliance" subject={`Product inspection certificate ${d.reportNo}`}>
      <Page size="A4" style={s.page}>
        <View style={s.top}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={s.wordmark}>BEEN COMPLIANCE</Text>
            <Text style={s.title}>Product inspection certificate</Text>
            <Text style={s.subtitle}>
              {d.stageLabel} · Report {d.reportNo}
            </Text>
          </View>
          <View style={s.qrBox}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={qr} style={s.qr} />
            <Text style={s.code}>{input.code}</Text>
            <Text style={s.verifyLine}>Verify this certificate at {input.verifyHostPath}</Text>
          </View>
        </View>

        <View style={[s.result, { borderColor: passed ? "#059669" : "#dc2626" }]}>
          <View>
            <Text style={s.resultLabel}>OVERALL AQL RESULT</Text>
            <Text style={{ fontSize: 10, color: slate, marginTop: 2 }}>
              ISO 2859-1, level {d.aql.level}, AQL {d.aql.critical} / {d.aql.major} / {d.aql.minor}
            </Text>
          </View>
          <Text style={[s.resultValue, { color: passed ? "#047857" : "#b91c1c" }]}>{passed ? "PASS" : "FAIL"}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>WHAT WAS INSPECTED</Text>
          <Row k="Product" v={d.productName} />
          <Row k="Category" v={d.categoryName || "—"} />
          <Row k="PO number" v={d.poNumber ?? "—"} />
          <Row k="Client reference" v={d.clientReference ?? "—"} />
          <Row k="Prepared for" v={d.clientName ?? "—"} />
          <Row k="Order quantity" v={d.orderQuantity?.toLocaleString("en-GB") ?? "—"} />
          <Row k="Inspection location" v={place ? `${d.factoryName}, ${place}` : d.factoryName} />
          <Row k="Date of inspection" v={formatUk(d.inspectionDate)} />
          <Row
            k="Defects found in sample"
            v={totalDefects === 0 ? "None" : `${found.Critical} critical, ${found.Major} major, ${found.Minor} minor`}
          />
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>ISSUED BY</Text>
          <Row k="Inspecting firm" v={d.accreditationNumber ? `${d.firmName} (${d.accreditationNumber})` : d.firmName} />
          {input.showInspectorName && d.inspectorName ? <Row k="Inspector" v={d.inspectorName} /> : null}
          <Row
            k="Issued"
            v={new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" }).format(input.issuedAt)}
          />
          <Row k="Version" v={input.previousCode ? `${input.version}, replaces ${input.previousCode}` : String(input.version)} />
        </View>

        <Text style={s.note}>
          This certificate confirms the result of the inspection above. The full inspection report, with the checklist and
          defect photos, is the record of the inspection and is available to the client in the Been Compliance portal. Scan
          the QR code or visit {input.verifyHostPath} and enter {input.code} to confirm this certificate is genuine and
          current. Only trust a page on {input.verifyHostPath.split("/")[0]}.
        </Text>

        <Text style={s.footer} fixed>
          Been Compliance · beencompliance.com · {CONTACT_LINE} · Registered office: {REGISTERED_OFFICE}
        </Text>
      </Page>
    </Document>
  );

  return renderToBuffer(doc);
}
