import type { Metadata } from "next";
import { PilotOffer, SampleReport } from "@/components/site/offer-sections";
import { ServiceLanding } from "@/components/site/service-landing";
import { PILOT_PRICE } from "@/lib/offers";
import { pageMetadata } from "@/lib/seo";

const PATH = "/services/toy-inspection";

export const metadata: Metadata = pageMetadata({
  title: "Toy Inspection UK: Goods-In Checks for Toy Importers",
  description:
    "Independent goods-in inspection of imported toys at your UK warehouse or 3PL. Markings, age warnings, small parts, batteries, packaging and workmanship checked, with a photo report within 24 hours.",
  path: PATH,
});

const FAQS = [
  {
    q: "Is this the same as safety testing in a lab?",
    a: "No. Lab testing checks a sample design against the toy safety standards. Our inspection checks the shipment you actually received: that the units match the approved sample, carry the right markings and warnings, and have no visible defects such as loose small parts, sharp edges or open battery compartments. Many importers use both.",
  },
  {
    q: "What markings and labels do you check?",
    a: "The UKCA or CE mark, your name and UK address as importer, batch or type numbers, age warnings such as 'not suitable for children under 3 years' where they apply, and any other warnings and instructions in English, on the toy and on the packaging.",
  },
  {
    q: "Where do you inspect?",
    a: "At your UK warehouse, 3PL or prep centre, soon after the delivery lands. We arrange the visit with them, so you don't need to move the stock or be there.",
  },
  {
    q: "What happens if the toys fail?",
    a: "You get a report with photos of every defect and how many units are affected. You can hold the stock back, have it sorted or reworked, and send the report to your supplier to claim replacements, a credit or a refund.",
  },
  {
    q: "How much does a toy inspection cost?",
    a: `Most checks take one inspector day and we quote a fixed price before booking. Our first three pilot clients pay ${PILOT_PRICE} for their first check.`,
  },
  {
    q: "Can you check the toys at the factory too?",
    a: "Yes. Through partner inspectors in China, Vietnam, India and other sourcing countries we can check the goods before they ship, then check them again when they land in the UK.",
  },
];

export default function ToyInspectionPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="Toy goods-in inspections"
      heading="Check imported toys before they reach your customers"
      intro="An independent inspector checks your toy delivery at your UK warehouse or 3PL, against your approved sample and the markings toys need in Great Britain. You get a clear pass or fail and a photo report within 24 hours, while the stock is still in your hands."
      highlights={[
        "Inspection at your UK warehouse, 3PL or prep centre",
        "UKCA or CE mark, importer details and age warnings checked",
        "Small parts, sharp edges, batteries and workmanship checked by hand",
        "Random sample sized to the shipment using ISO 2859-1 (AQL)",
      ]}
      quoteService="uk-arrival"
      schema={{
        name: "Toy goods-in inspection",
        serviceType: "Inspection of imported toys at UK warehouses and 3PLs",
        description:
          "Independent goods-in inspection of imported toys at UK warehouses and 3PLs, checking markings, age warnings, small parts, batteries, packaging and workmanship, with a photo report within 24 hours.",
        areaServed: "United Kingdom",
      }}
      sections={[
        {
          heading: "Why check toys when they land?",
          points: [
            <>
              <strong className="text-navy">As the importer, you carry the duty.</strong> Under the Toys (Safety)
              Regulations 2011 the business that places a toy on the GB market must make sure it is safe and properly
              marked. A faulty batch can mean a withdrawal or recall.
            </>,
            <>
              <strong className="text-navy">The shipment isn&apos;t always the sample.</strong> Cheaper materials,
              missing warnings or loose parts can slip into a production run that passed testing as a prototype.
            </>,
            <>
              <strong className="text-navy">Evidence for your supplier.</strong> A dated, independent photo report
              makes it much easier to claim a credit, replacements or a refund.
            </>,
          ],
        },
        {
          heading: "What we check",
          points: [
            "Carton and unit counts against the packing list",
            "UKCA or CE mark, importer name and UK address, batch or type number",
            "Age warnings and other warnings in English, on the toy and the packaging",
            "Small parts, seams, stuffing, sharp points and edges, by hand",
            "Battery compartments closed and secure, batteries and chargers present as specified",
            "Function, colour, finish and accessories against your approved sample",
          ],
        },
        {
          heading: "How it works",
          points: [
            "Tell us what has arrived, where it is and roughly how many units. We reply with a fixed price, usually within one working day.",
            "We agree a date with you and the warehouse and send an independent inspector.",
            "The inspector draws a random sample, checks it and photographs every finding.",
            "You get the report within 24 hours, before the toys go out to shops or customers.",
          ],
        },
      ]}
      extra={
        <>
          <SampleReport />
          <PilotOffer />
        </>
      }
      faqs={FAQS}
      related={[
        { href: "/services/uk-goods-in-inspection", label: "UK goods-in checks" },
        { href: "/services/amazon-fba-inspection", label: "Amazon FBA stock inspections" },
        { href: "/services/pre-shipment-inspection", label: "Pre-shipment inspections overseas" },
        { href: "/quote/instant?service=uk-arrival", label: "Get an instant price" },
      ]}
      cta={{
        title: "Toys landing in the UK?",
        text: `Tell us what's arriving and where. Our first three pilot clients pay ${PILOT_PRICE} for their first check.`,
      }}
    />
  );
}
