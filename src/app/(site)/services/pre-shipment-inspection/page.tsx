import type { Metadata } from "next";
import { ServiceLanding } from "@/components/site/service-landing";
import { pageMetadata } from "@/lib/seo";

const PATH = "/services/pre-shipment-inspection";

export const metadata: Metadata = pageMetadata({
  title: "Pre-Shipment Inspection for UK Importers",
  description:
    "Pre-shipment inspections at your supplier's factory in China, India, Vietnam, Turkey and beyond. AQL sampling to ISO 2859-1 and a photo report within 24 hours, before you pay the balance.",
  path: PATH,
});

const FAQS = [
  {
    q: "When should a pre-shipment inspection take place?",
    a: "When production is finished and most of the order is packed, usually at least 80%. That way the sample represents the goods that will actually ship, and there is still time to fix problems before the container leaves.",
  },
  {
    q: "What is AQL?",
    a: "AQL stands for Acceptance Quality Limit. It is the method in ISO 2859-1 for picking a random sample sized to your order and deciding whether the order passes. You choose how strict the limits are for critical, major and minor defects.",
  },
  {
    q: "Which countries do you cover?",
    a: "We arrange inspections in the main sourcing countries for UK sellers, including China, India, Vietnam and Turkey, and we can check goods on arrival anywhere in the UK.",
  },
  {
    q: "How much does a pre-shipment inspection cost?",
    a: "Inspections are priced per inspector day, which covers most single orders. Tell us the product, quantity and factory location and we'll send a fixed price with no hidden extras.",
  },
  {
    q: "Is this the same as product safety testing?",
    a: "No. An inspection checks the goods against your specification and order, including labelling and markings such as UKCA or CE. Laboratory safety testing is a separate service, and we can tell you when you are likely to need it.",
  },
];

export default function PreShipmentInspectionPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="Pre-shipment inspection"
      heading="Pre-shipment inspections for UK importers and online sellers"
      intro="Before you pay the balance, we send an inspector to your supplier's factory to check the finished goods against your specification. You get a clear pass or fail and a photo report within 24 hours."
      highlights={[
        "Random sample sized to your order using ISO 2859-1 (AQL)",
        "Checks on quantity, workmanship, function, labels and packaging",
        "A photo report within 24 hours, with a clear verdict",
        "Leverage to get faults fixed before the goods ship",
      ]}
      quoteService="pre-shipment"
      schema={{
        name: "Pre-shipment inspection",
        serviceType: "Pre-shipment product inspection",
        description:
          "Final random inspection of consumer products at the supplier's factory before shipment to the UK, using ISO 2859-1 AQL sampling, with a photo report within 24 hours.",
      }}
      sections={[
        {
          heading: "What is a pre-shipment inspection?",
          body: [
            "A pre-shipment inspection, also called a final random inspection, is a quality check on finished goods at the factory before they are shipped. It is the most common inspection for importers because it shows you what you are actually about to receive.",
            "Once goods are on a ship and the balance is paid, getting a supplier to fix faults is slow and expensive. Returns, poor reviews and marketplace warnings cost far more than one inspection.",
          ],
        },
        {
          heading: "What we check",
          points: [
            "Quantity shipped against your purchase order",
            "Appearance and workmanship defects, graded critical, major and minor",
            "Function and on-site tests, such as assembly, fit and basic electrical checks",
            "Dimensions, weight, colour and materials against your specification",
            "Labels, markings, barcodes, instructions and UK safety warnings",
            "Carton condition, packing method and shipping marks",
          ],
        },
        {
          heading: "Who books pre-shipment inspections?",
          body: [
            "UK importers, Amazon FBA and Shopify sellers, brand owners and wholesalers buying from overseas factories. Whether it is your first order with a new supplier or a repeat run, an independent check protects your margin and your reviews.",
          ],
        },
      ]}
      faqs={FAQS}
      related={[
        { href: "/services/product-inspections", label: "All product inspection types" },
        { href: "/services/uk-goods-in-inspection", label: "UK goods-in checks" },
        { href: "/quote?service=pre-shipment", label: "Get a pre-shipment inspection quote" },
      ]}
      cta={{
        title: "Order nearly ready to ship?",
        text: "Tell us the product, quantity and factory location and we'll send a fixed price. Stock already in the UK? Ask about a goods-in check.",
      }}
    />
  );
}
