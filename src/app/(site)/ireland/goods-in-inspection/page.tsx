import type { Metadata } from "next";
import { SampleReport } from "@/components/site/offer-sections";
import { ServiceLanding } from "@/components/site/service-landing";
import { pageMetadata } from "@/lib/seo";

const PATH = "/ireland/goods-in-inspection";

export const metadata: Metadata = pageMetadata({
  title: "Goods-In Inspection Ireland: Check Imported Stock in Dublin, Cork and Beyond",
  description:
    "Independent goods-in checks on imported stock at your warehouse, 3PL or fulfilment centre in Ireland. Catch faulty stock before you sell it or pay the supplier. AQL sampling, photo report within 24 hours.",
  path: PATH,
});

const FAQS = [
  {
    q: "Where in Ireland do you carry out goods-in checks?",
    a: "Wherever your stock is: your own warehouse, a 3PL, a fulfilment centre or an Amazon prep centre, in Dublin, Cork, Limerick, Galway or elsewhere in the Republic of Ireland. We arrange access with the warehouse so you don't have to.",
  },
  {
    q: "Why check stock in Ireland rather than at the factory?",
    a: "Many sellers never get a factory inspection done, or the supplier controls who visits. A goods-in check happens on stock you already own, on neutral ground, before it reaches your customers. It also gives you an independent record if you need to claim from your supplier.",
  },
  {
    q: "Do you check goods bought from UK suppliers too?",
    a: "Yes. Goods from Great Britain, China or anywhere else can be checked when they land in Ireland, against your order, your specification and the labelling you need to sell in the EU.",
  },
  {
    q: "Can your report support a claim against my supplier?",
    a: "Yes. The report is written by an independent inspector, with a random AQL sample, photos of every defect and the quantities affected. Importers use it to ask for replacement units, a credit or a refund. We are inspectors, not lawyers, so for a formal dispute you may also want legal advice.",
  },
  {
    q: "How much does a goods-in check cost?",
    a: "Most checks take one inspector day. We always quote a fixed price in euros before booking, with no hidden extras.",
  },
];

export default function IrelandGoodsInPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="Goods-in checks in Ireland"
      heading="Catch faulty stock in Ireland before you sell it or pay for it"
      intro="An independent inspector checks your delivery at your Irish warehouse, 3PL or fulfilment centre. You get a clear pass or fail and a photo report within 24 hours, while you can still hold the stock back and go to your supplier."
      highlights={[
        "Inspection where your stock is, arranged with your warehouse",
        "Counts, labels, packaging and product quality checked against your spec",
        "Random sample sized to the delivery using ISO 2859-1 (AQL)",
        "Photo report you can send straight to your supplier",
      ]}
      quoteService="ireland-arrival"
      schema={{
        name: "Goods-in inspection in Ireland",
        serviceType: "Goods-in inspection of imported stock at warehouses and 3PLs in Ireland",
        description:
          "Independent goods-in inspection of imported stock at warehouses, 3PLs and fulfilment centres in Ireland, checking counts, labels, packaging and product quality, with a photo report within 24 hours.",
        areaServed: "Ireland",
      }}
      sections={[
        {
          heading: "Why check stock when it lands?",
          points: [
            <>
              <strong className="text-navy">Faulty batches cost you twice.</strong> Returns, refunds and bad reviews
              follow once faulty units reach customers, and by then the supplier has usually been paid.
            </>,
            <>
              <strong className="text-navy">You still control the stock.</strong> Faulty or wrong goods can be sorted,
              reworked or held back before they go on sale.
            </>,
            <>
              <strong className="text-navy">Selling in the EU needs the right labels.</strong> Missing traceability
              details, warnings or markings can stop a listing or a sale. We check them on the goods themselves.
            </>,
          ],
        },
        {
          heading: "What we check",
          points: [
            "Carton and unit counts against the packing list and your order",
            "Labels, barcodes and shipping marks: present, readable and matching the product",
            "CE marking, warnings and instructions where the product needs them",
            "Batch or serial numbers and the manufacturer's and EU contact details on the product or packaging",
            "Carton condition and packaging",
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
        { href: "/ireland", label: "All inspections in Ireland" },
        { href: "/ireland/gpsr-product-checks", label: "GPSR product checks" },
        { href: "/northern-ireland", label: "Northern Ireland" },
        { href: "/quote?service=ireland-arrival", label: "Get a fixed price" },
      ]}
      cta={{
        title: "Stock landing in Ireland?",
        text: "Tell us what's arriving and where. We'll come back with a fixed price in euros, usually within one working day.",
      }}
    />
  );
}
