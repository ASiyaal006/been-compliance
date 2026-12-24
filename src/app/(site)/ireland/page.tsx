import type { Metadata } from "next";
import Link from "next/link";
import { SampleReport } from "@/components/site/offer-sections";
import { ServiceLanding } from "@/components/site/service-landing";
import { pageMetadata } from "@/lib/seo";

const PATH = "/ireland";

export const metadata: Metadata = pageMetadata({
  title: "Product Inspection Ireland: Goods-In and GPSR Checks",
  description:
    "Independent product inspections in Ireland and Northern Ireland for importers and online sellers. Goods-in checks at your warehouse or 3PL and GPSR pre-sale checks, with a photo report within 24 hours.",
  path: PATH,
});

const FAQS = [
  {
    q: "Where in Ireland do you inspect?",
    a: "Across the Republic of Ireland, with Dublin, Cork, Limerick and Galway the most common, and across Northern Ireland. We go to wherever your stock is: your own warehouse, a 3PL, a fulfilment centre or a prep centre.",
  },
  {
    q: "Who carries out the inspection?",
    a: "An independent inspector who works for Been Compliance, checks a random sample of your goods against your specification and records every finding in our inspection app, so the report reaches you quickly.",
  },
  {
    q: "Do you charge in euros?",
    a: "Yes. Customers in the Republic of Ireland get a fixed price in euros before booking. Customers in Northern Ireland are quoted in pounds.",
  },
  {
    q: "Can you check goods for the EU General Product Safety Regulation (GPSR)?",
    a: "Yes. We check the physical product and its labelling against what GPSR expects to see, such as traceability details, the manufacturer's and the EU responsible person's contact details, and warnings. We are inspectors, not lawyers, so we tell you what we found rather than giving legal advice.",
  },
  {
    q: "How quickly can you come?",
    a: "Tell us where the goods are and when they arrive. We confirm a date and a fixed price, usually within one working day.",
  },
];

export default function IrelandPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="Ireland and Northern Ireland"
      heading="Product inspections in Ireland, before you sell or pay"
      intro="Been Compliance checks imported stock for Irish importers and online sellers. An independent inspector checks a random sample at your warehouse or 3PL and you get a clear pass or fail, with photos, within 24 hours."
      highlights={[
        "Goods-in checks at your warehouse, 3PL or prep centre in Ireland",
        "GPSR pre-sale checks of labels, markings and traceability",
        "Northern Ireland covered for both UK and EU rules",
        "Fixed price in euros, agreed before we book",
      ]}
      quoteService="ireland-arrival"
      schema={{
        name: "Product inspection in Ireland",
        serviceType: "Consumer product inspection for importers and online sellers in Ireland",
        description:
          "Independent goods-in and GPSR pre-sale product inspections for importers and online sellers in the Republic of Ireland and Northern Ireland, with a photo report within 24 hours.",
        areaServed: "Ireland",
      }}
      sections={[
        {
          heading: "Our inspections in Ireland",
          points: [
            <>
              <strong className="text-navy">Goods-in checks.</strong> Catch faulty or wrong stock when it lands, while you
              can still hold it back and claim from your supplier.{" "}
              <Link href="/ireland/goods-in-inspection" className="font-medium text-navy underline">
                Goods-in checks in Ireland
              </Link>
            </>,
            <>
              <strong className="text-navy">GPSR pre-sale checks.</strong> Make sure the product and its labels show what
              the EU General Product Safety Regulation expects before you list it.{" "}
              <Link href="/ireland/gpsr-product-checks" className="font-medium text-navy underline">
                GPSR product checks
              </Link>
            </>,
            <>
              <strong className="text-navy">Northern Ireland.</strong> Goods in Northern Ireland follow EU product rules,
              so we check against both.{" "}
              <Link href="/northern-ireland" className="font-medium text-navy underline">
                Inspections in Northern Ireland
              </Link>
            </>,
            <>
              <strong className="text-navy">Before shipping.</strong> Our partner inspectors can also check your goods at
              the factory in China, India, Vietnam and other sourcing countries.{" "}
              <Link href="/services/pre-shipment-inspection" className="font-medium text-navy underline">
                Pre-shipment inspections
              </Link>
            </>,
          ],
        },
        {
          heading: "How it works",
          points: [
            "Tell us what has arrived or is arriving, where it is and roughly how many units. We reply with a fixed price, usually within one working day.",
            "We agree a date with you and the warehouse and send an independent inspector.",
            "The inspector draws a random sample sized to the delivery using ISO 2859-1 (AQL), checks it and photographs every finding.",
            "You get the report within 24 hours, ready to send to your supplier if anything is wrong.",
          ],
        },
      ]}
      extra={<SampleReport />}
      faqs={FAQS}
      related={[
        { href: "/ireland/goods-in-inspection", label: "Goods-in checks in Ireland" },
        { href: "/ireland/gpsr-product-checks", label: "GPSR product checks" },
        { href: "/northern-ireland", label: "Northern Ireland" },
        { href: "/quote?service=ireland-arrival", label: "Get a fixed price" },
      ]}
      cta={{
        title: "Stock arriving in Ireland?",
        text: "Tell us what it is and where it is. We'll come back with a fixed price, usually within one working day.",
      }}
    />
  );
}
