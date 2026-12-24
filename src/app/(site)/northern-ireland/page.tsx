import type { Metadata } from "next";
import { SampleReport } from "@/components/site/offer-sections";
import { ServiceLanding } from "@/components/site/service-landing";
import { pageMetadata } from "@/lib/seo";

const PATH = "/northern-ireland";

export const metadata: Metadata = pageMetadata({
  title: "Product Inspection Northern Ireland: Goods-In Checks in Belfast and Beyond",
  description:
    "Independent goods-in checks on imported stock at warehouses and 3PLs in Northern Ireland, against both UK and EU product rules. AQL sampling, photo report within 24 hours.",
  path: PATH,
});

const FAQS = [
  {
    q: "Where in Northern Ireland do you inspect?",
    a: "Belfast and anywhere else in Northern Ireland: your own warehouse, a 3PL, a fulfilment centre or a retailer's distribution centre. We arrange access with the warehouse.",
  },
  {
    q: "Which product rules apply in Northern Ireland?",
    a: "Under the Windsor Framework, goods placed on the market in Northern Ireland follow EU product rules, including the EU General Product Safety Regulation. That means CE marking where a product needs it, as the UKCA mark on its own is not enough there, plus EU-style traceability and contact details.",
  },
  {
    q: "Can you check goods for sale in both Northern Ireland and Great Britain?",
    a: "Yes. Tell us where the goods will be sold and we check the markings and labels needed for each market, as well as the product itself.",
  },
  {
    q: "How much does a check cost?",
    a: "Most checks take one inspector day. We quote a fixed price in pounds before booking, with no hidden extras.",
  },
];

export default function NorthernIrelandPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="Northern Ireland"
      heading="Goods-in checks in Northern Ireland, for UK and EU rules"
      intro="Stock sold in Northern Ireland has to meet EU product rules as well as UK expectations. An independent inspector checks your delivery at your warehouse or 3PL and you get a clear pass or fail, with photos, within 24 hours."
      highlights={[
        "Inspection at your warehouse or 3PL in Northern Ireland",
        "CE marking, traceability and contact details checked for EU rules",
        "Random sample sized to the delivery using ISO 2859-1 (AQL)",
        "Fixed price in pounds, agreed before we book",
      ]}
      quoteService="ireland-arrival"
      schema={{
        name: "Product inspection in Northern Ireland",
        serviceType: "Goods-in inspection of imported stock at warehouses and 3PLs in Northern Ireland",
        description:
          "Independent goods-in inspection of imported stock in Northern Ireland against UK and EU product rules, with a photo report within 24 hours.",
        areaServed: "United Kingdom",
      }}
      sections={[
        {
          heading: "What we check",
          points: [
            "Carton and unit counts against the packing list and your order",
            "CE marking where the product needs it, and UK markings for goods also sold in Great Britain",
            "Batch or serial numbers, and manufacturer and responsible person details",
            "Warnings, instructions and labels",
            "Function, workmanship, dimensions, colour and accessories against your spec",
          ],
        },
        {
          heading: "How it works",
          points: [
            "Tell us what has arrived, where it is and roughly how many units. We reply with a fixed price, usually within one working day.",
            "We agree a date with you and the warehouse and send an independent inspector.",
            "The inspector draws a random sample, checks it and photographs every finding.",
            "You get the report within 24 hours.",
          ],
        },
      ]}
      extra={<SampleReport />}
      faqs={FAQS}
      related={[
        { href: "/ireland", label: "Inspections in the Republic of Ireland" },
        { href: "/services/uk-goods-in-inspection", label: "UK goods-in checks" },
        { href: "/ireland/gpsr-product-checks", label: "GPSR product checks" },
        { href: "/quote?service=ireland-arrival", label: "Get a fixed price" },
      ]}
      cta={{
        title: "Stock landing in Northern Ireland?",
        text: "Tell us what's arriving and where. We'll come back with a fixed price, usually within one working day.",
      }}
    />
  );
}
