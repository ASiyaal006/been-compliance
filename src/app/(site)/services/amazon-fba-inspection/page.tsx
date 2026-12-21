import type { Metadata } from "next";
import { PilotOffer, SampleReport } from "@/components/site/offer-sections";
import { ServiceLanding } from "@/components/site/service-landing";
import { PILOT_PRICE } from "@/lib/offers";
import { pageMetadata } from "@/lib/seo";

const PATH = "/services/amazon-fba-inspection";

export const metadata: Metadata = pageMetadata({
  title: "Amazon FBA Inspection UK: Check Stock Before It Goes to Amazon",
  description:
    "Independent inspection of your Amazon FBA stock at a UK prep centre or 3PL, before it is sent to Amazon. Labels, FNSKU barcodes, packaging and product quality checked, with a photo report within 24 hours.",
  path: PATH,
});

const FAQS = [
  {
    q: "When is the best time to inspect FBA stock?",
    a: "After it lands at your UK prep centre or 3PL and before it is sent in to Amazon. At that point you still control the stock, so anything faulty or mislabelled can be fixed, reworked or held back instead of turning into returns and negative reviews.",
  },
  {
    q: "Do you work with my prep centre?",
    a: "Yes. We contact your prep centre or 3PL, agree a time and inspect the stock where it is. You don't need to move it or be there.",
  },
  {
    q: "What do you check for Amazon?",
    a: "FNSKU labels and barcodes (that they scan and match the listing), carton and unit counts, poly bag and suffocation warnings where needed, packaging that will survive the Amazon network, UK markings, and the product itself: function, workmanship, dimensions, colour and accessories against your spec.",
  },
  {
    q: "What happens if the stock fails?",
    a: "You get a report with photos of every defect and how many units are affected. You can ask the prep centre to sort or rework the stock, hold it back, and send the report to your supplier to claim replacements, a credit or a refund.",
  },
  {
    q: "How much does an FBA inspection cost?",
    a: `Most checks take one inspector day and we quote a fixed price before booking. Our first three pilot clients pay ${PILOT_PRICE} for their first check.`,
  },
  {
    q: "Can you also inspect at the factory?",
    a: "Yes. Through partner inspectors in China, India, Vietnam and other sourcing countries we can check the goods before they ship, then check them again when they land in the UK.",
  },
];

export default function AmazonFbaInspectionPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="Amazon FBA stock inspections"
      heading="Check your FBA stock before Amazon and your customers do"
      intro="An independent inspector checks your delivery at your UK prep centre or 3PL before it is sent in to Amazon. You get a clear pass or fail and a photo report within 24 hours, while you can still fix the problem."
      highlights={[
        "Inspection at your UK prep centre or 3PL, arranged with them",
        "FNSKU labels, barcodes, counts and packaging checked against Amazon's needs",
        "Random sample sized to the shipment using ISO 2859-1 (AQL)",
        "Photo report you can send straight to your supplier",
      ]}
      quoteService="uk-arrival"
      schema={{
        name: "Amazon FBA stock inspection",
        serviceType: "Inspection of Amazon FBA stock at UK prep centres and 3PLs",
        description:
          "Independent inspection of Amazon FBA stock at UK prep centres and 3PLs before it is sent to Amazon, checking labels, FNSKU barcodes, counts, packaging and product quality, with a photo report within 24 hours.",
        areaServed: "United Kingdom",
      }}
      sections={[
        {
          heading: "Why check FBA stock in the UK?",
          points: [
            <>
              <strong className="text-navy">Bad batches hurt your account.</strong> Faulty units lead to returns,
              one-star reviews, listing warnings and stranded or unfulfillable stock.
            </>,
            <>
              <strong className="text-navy">Label and barcode mistakes are expensive.</strong> A wrong or unreadable
              FNSKU can mean stock that Amazon can&apos;t receive or that gets sold as the wrong item.
            </>,
            <>
              <strong className="text-navy">You may never have had a factory check.</strong> A UK check happens on
              stock you already own, on neutral ground, and gives you independent evidence for your supplier.
            </>,
          ],
        },
        {
          heading: "What we check",
          points: [
            "Carton and unit counts against the packing list and your shipment plan",
            "FNSKU labels: present, readable, scanning and matching the right product",
            "Poly bags, suffocation warnings and bundling where needed",
            "Carton condition and packaging strong enough for the Amazon network",
            "UK markings and warnings such as UKCA or CE, importer details and WEEE",
            "Function, workmanship, dimensions, colour and accessories against your spec",
          ],
        },
        {
          heading: "How it works",
          points: [
            "Tell us what has arrived, which prep centre or 3PL it's at and roughly how many units. We reply with a fixed price, usually within one working day.",
            "We agree a date with you and the prep centre and send an independent inspector.",
            "The inspector draws a random sample, checks it and photographs every finding.",
            "You get the report within 24 hours, before the stock is sent in to Amazon.",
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
        { href: "/services/pre-shipment-inspection", label: "Pre-shipment inspections overseas" },
        { href: "/quote/instant?service=uk-arrival", label: "Get an instant price" },
        { href: "/quote?service=uk-arrival", label: "Get a quote for your FBA stock" },
      ]}
      cta={{
        title: "Stock landing at your prep centre?",
        text: `Tell us what's arriving and where. Our first three pilot clients pay ${PILOT_PRICE} for their first check.`,
      }}
    />
  );
}
