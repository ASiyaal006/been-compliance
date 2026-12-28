import type { Metadata } from "next";
import { PilotOffer, SampleReport } from "@/components/site/offer-sections";
import { ServiceLanding } from "@/components/site/service-landing";
import { PILOT_PRICE } from "@/lib/offers";
import { pageMetadata } from "@/lib/seo";

const PATH = "/services/uk-goods-in-inspection";

export const metadata: Metadata = pageMetadata({
  title: "UK Goods-In and Arrival Inspections for Imported Stock",
  description:
    "Independent goods-in checks on imported stock at your UK warehouse, 3PL or FBA prep centre. Catch faulty stock before you sell it or pay the supplier. AQL sampling, photo report within 24 hours.",
  path: PATH,
});

const FAQS = [
  {
    q: "Where do you carry out goods-in checks?",
    a: "Anywhere in the UK where your stock is: your own warehouse, a 3PL, an Amazon FBA prep centre or a retailer's distribution centre. We arrange access with the warehouse so you don't have to.",
  },
  {
    q: "Why check stock in the UK rather than at the factory?",
    a: "Many sellers never get a factory inspection done, or the supplier controls who visits. A UK check happens on goods you already own, on neutral ground, before they reach customers or Amazon. It also gives you an independent record if you need to claim from your supplier.",
  },
  {
    q: "Can your report support a claim against my supplier?",
    a: "Yes. The report is written by an independent inspector, with a random AQL sample, photos of every defect and the quantities affected. Importers use it to ask for replacement units, a credit or a refund. We are inspectors, not lawyers, so for a formal legal dispute you may also want advice from a solicitor.",
  },
  {
    q: "How quickly can you come?",
    a: "Usually within a few working days of your request, and often sooner for a delivery that is waiting to go live. Tell us when the goods land and we'll plan around it.",
  },
  {
    q: "How much does a goods-in check cost?",
    a: `Most checks take one inspector day and we always quote a fixed price before booking. Our first three pilot clients pay ${PILOT_PRICE} for their first check.`,
  },
  {
    q: "Do you also inspect at factories overseas?",
    a: "Yes, through our partner inspectors in China, India, Vietnam and other sourcing countries. Ask us when you place your next order and we'll quote for a pre-shipment check as well.",
  },
];

export default function UkGoodsInInspectionPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="UK goods-in and arrival inspections"
      heading="Catch faulty stock before you sell it or pay the supplier"
      intro="An independent inspector checks your delivery at your UK warehouse, 3PL or prep centre. You get a clear pass or fail and a photo report within 24 hours, before the stock goes live or the balance is paid."
      highlights={[
        "On-site check anywhere in the UK, arranged with your warehouse",
        "Random sample sized to the delivery using ISO 2859-1 (AQL)",
        "Counts, labels, FNSKU barcodes, UK markings, function and workmanship",
        "An independent report you can send straight to your supplier",
      ]}
      quoteService="uk-arrival"
      schema={{
        name: "UK goods-in inspection",
        serviceType: "Goods-in and arrival inspection of imported consumer products",
        description:
          "Independent goods-in and arrival inspections of imported consumer products at UK warehouses, 3PLs and FBA prep centres, using ISO 2859-1 AQL sampling, with a photo report within 24 hours.",
        areaServed: "United Kingdom",
      }}
      sections={[
        {
          heading: "Who books a goods-in check?",
          points: [
            <>
              <strong className="text-navy">Amazon and Shopify sellers</strong> whose stock lands at a 3PL or FBA prep
              centre. One bad batch means returns, one-star reviews and account health warnings.
            </>,
            <>
              <strong className="text-navy">Wholesalers and distributors</strong> who want an independent check at goods-in
              before stock goes out to their own customers.
            </>,
            <>
              <strong className="text-navy">Retailers</strong> seeing high returns or complaints on a product line, who
              need to know how big the problem is.
            </>,
            <>
              <strong className="text-navy">Importers in a dispute with a supplier</strong> who need an independent report
              to claim replacement units, a credit or a refund.
            </>,
          ],
        },
        {
          heading: "What we check",
          points: [
            "Carton count and quantities against the packing list and purchase order",
            "Carton condition, packing and shipping marks",
            "Labels and barcodes, including Amazon FNSKU labels",
            "UK markings and warnings such as UKCA or CE, importer details and WEEE",
            "Function and assembly tests on a random sample",
            "Workmanship, appearance, dimensions, colour and materials against your spec",
          ],
        },
        {
          heading: "How it works",
          points: [
            "Tell us what has arrived, where it is and roughly how many units. We reply with a fixed price, usually within one working day.",
            "We agree a date with you and your warehouse and send an independent inspector.",
            "The inspector draws a random sample, checks it against your spec and photographs every finding.",
            "You get the report within 24 hours, with a clear verdict and what to do next.",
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
        { href: "/services/amazon-fba-inspection", label: "Amazon FBA stock inspections" },
        { href: "/services/toy-inspection", label: "Toy goods-in inspections" },
        { href: "/services/product-inspections", label: "All product inspection types" },
        { href: "/services/pre-shipment-inspection", label: "Pre-shipment inspections overseas" },
        { href: "/quote/instant?service=uk-arrival", label: "Get an instant goods-in check price" },
        { href: "/quote?service=uk-arrival", label: "Get a goods-in check quote" },
      ]}
      cta={{
        title: "Delivery landing soon?",
        text: `Tell us what's arriving and where. Our first three pilot clients pay ${PILOT_PRICE} for their first check.`,
      }}
    />
  );
}
