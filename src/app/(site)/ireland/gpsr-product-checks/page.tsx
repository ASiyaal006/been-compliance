import type { Metadata } from "next";
import { SampleReport } from "@/components/site/offer-sections";
import { ServiceLanding } from "@/components/site/service-landing";
import { pageMetadata } from "@/lib/seo";

const PATH = "/ireland/gpsr-product-checks";

export const metadata: Metadata = pageMetadata({
  title: "GPSR Product Checks in Ireland: Labels and Traceability Before You Sell",
  description:
    "Independent pre-sale checks for Irish sellers under the EU General Product Safety Regulation (GPSR): traceability, manufacturer and EU responsible person details, warnings and markings checked on your actual stock.",
  path: PATH,
});

const FAQS = [
  {
    q: "What is GPSR?",
    a: "The EU General Product Safety Regulation (EU) 2023/988 has applied since 13 December 2024. It sets the safety rules for consumer products sold in the EU, including Ireland and Northern Ireland, and covers online sales as well as shops.",
  },
  {
    q: "What do you check for GPSR?",
    a: "On a random sample of your stock we check that each product carries a type, batch or serial number, the manufacturer's name and postal and electronic address, the details of the EU responsible person where one is needed, and the warnings and safety information in English. We also check markings such as CE where the product needs them, and the product itself against your spec.",
  },
  {
    q: "Is this a legal compliance certificate?",
    a: "No. We are independent inspectors, not lawyers or a notified body. Our report records what is on your goods and where it falls short, so you and your advisers can fix it before you sell.",
  },
  {
    q: "Do online sellers need to worry about GPSR?",
    a: "Yes. GPSR applies to products sold online, and marketplaces ask sellers for traceability and contact details. A check on the goods themselves shows whether what arrived matches what your listing says.",
  },
  {
    q: "How much does a GPSR check cost?",
    a: "Most checks take one inspector day and can be combined with a goods-in check. We quote a fixed price in euros before booking.",
  },
];

export default function IrelandGpsrPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="GPSR pre-sale checks"
      heading="Check your stock meets GPSR labelling before you sell in Ireland"
      intro="Since 13 December 2024, consumer products sold in the EU must be traceable and carry the right contact details and warnings. An independent inspector checks your actual stock in Ireland and tells you what is missing, with photos, before you list it."
      highlights={[
        "Traceability: type, batch or serial number on the product",
        "Manufacturer and EU responsible person details",
        "Warnings, instructions and markings such as CE",
        "Photo report you can act on, within 24 hours",
      ]}
      quoteService="ireland-arrival"
      schema={{
        name: "GPSR product check in Ireland",
        serviceType: "Pre-sale product labelling and traceability check under the EU General Product Safety Regulation",
        description:
          "Independent pre-sale checks of consumer products in Ireland against GPSR labelling and traceability expectations: identification numbers, manufacturer and EU responsible person details, warnings and markings.",
        areaServed: "Ireland",
      }}
      sections={[
        {
          heading: "Why check GPSR labelling on the goods themselves?",
          body: [
            "Paperwork from a supplier says what should be on the product. A check of the delivery shows what is actually there. Missing batch numbers, the wrong address or warnings in the wrong language are cheap to fix in the warehouse and expensive once the goods are on sale.",
          ],
        },
        {
          heading: "What we check",
          points: [
            "A type, batch or serial number on each product, or on the packaging where the product is too small",
            "The manufacturer's name, registered trade name or mark, and postal and electronic address",
            "The EU responsible person's details where the manufacturer is outside the EU",
            "Warnings, safety information and instructions in English",
            "CE and other markings where the product needs them",
            "Workmanship, function and packaging against your spec",
          ],
        },
        {
          heading: "How it works",
          points: [
            "Tell us the product, where the stock is and how many units. We reply with a fixed price, usually within one working day.",
            "An independent inspector checks a random sample, sized using ISO 2859-1 (AQL).",
            "You get a photo report within 24 hours listing anything missing or wrong.",
          ],
        },
      ]}
      extra={<SampleReport />}
      faqs={FAQS}
      related={[
        { href: "/ireland", label: "All inspections in Ireland" },
        { href: "/ireland/goods-in-inspection", label: "Goods-in checks in Ireland" },
        { href: "/northern-ireland", label: "Northern Ireland" },
        { href: "/quote?service=ireland-arrival", label: "Get a fixed price" },
      ]}
      cta={{
        title: "Listing new stock in Ireland?",
        text: "Tell us the product and where it is. We'll come back with a fixed price in euros, usually within one working day.",
      }}
    />
  );
}
