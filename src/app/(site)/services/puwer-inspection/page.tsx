import type { Metadata } from "next";
import { ServiceLanding } from "@/components/site/service-landing";
import { pageMetadata } from "@/lib/seo";

const PATH = "/services/puwer-inspection";

export const metadata: Metadata = pageMetadata({
  title: "PUWER Inspections UK",
  description:
    "PUWER inspections of machinery, workshop equipment and power tools anywhere in the UK. Written records for every item, QR tags, online certificates and reminders before the next inspection.",
  path: PATH,
});

const FAQS = [
  {
    q: "Is a PUWER inspection a legal requirement?",
    a: "Yes, where it applies. Regulation 6 of the Provision and Use of Work Equipment Regulations 1998 requires work equipment to be inspected where its safety depends on how it is installed, or where it is exposed to conditions that can cause dangerous deterioration. The results must be recorded.",
  },
  {
    q: "How often does work equipment need a PUWER inspection?",
    a: "The regulations do not set one interval. It depends on the type of equipment, how hard it is used, the manufacturer's instructions and the risks if it fails. Many businesses inspect every 6 or 12 months. We'll suggest a sensible interval for each item and remind you before it is due.",
  },
  {
    q: "What is the difference between PUWER and LOLER?",
    a: "PUWER covers all work equipment, from saws and presses to compressors and workshop kit. LOLER adds extra rules for lifting equipment, including thorough examinations at fixed intervals. Lifting equipment needs both, and we can do both on the same visit.",
  },
  {
    q: "Do you cover my area?",
    a: "Yes. We work across the UK. Tell us your postcode and roughly what equipment you have and we'll send a fixed price.",
  },
];

export default function PuwerInspectionPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="PUWER inspection, UK-wide"
      heading="PUWER inspections for machinery and work equipment"
      intro="We inspect the machinery, tools and workshop equipment your team uses every day, record the result for every item and remind you before the next inspection is due. Available anywhere in the UK."
      highlights={[
        "A competent inspector on site at a time that suits you",
        "A written record for every item, the same day",
        "Clear pass or fail, with photos and what to fix",
        "Every record online, with email reminders before the next one",
      ]}
      quoteService="puwer"
      schema={{
        name: "PUWER inspection",
        serviceType: "PUWER work equipment inspection",
        description:
          "Inspection of work equipment under regulation 6 of the Provision and Use of Work Equipment Regulations 1998, with written records, QR tags and reminders.",
      }}
      sections={[
        {
          heading: "What is a PUWER inspection?",
          body: [
            "The Provision and Use of Work Equipment Regulations 1998 (PUWER) say that equipment used at work must be suitable, maintained in a safe condition and inspected where deterioration could make it dangerous.",
            "A PUWER inspection is a documented check by a competent person that each piece of equipment is still safe to use. It looks at guards, controls, emergency stops, electrical safety, wear and damage, and whether the equipment is being used as intended.",
          ],
        },
        {
          heading: "Equipment we inspect",
          points: [
            "Workshop machinery: lathes, drills, saws, presses and grinders",
            "Compressors, pressure washers and air tools",
            "Vehicle workshop equipment such as tyre changers and wheel balancers",
            "Woodworking and metalworking machines",
            "Warehouse equipment such as pallet trucks, roller cages and conveyors",
            "Farm and grounds machinery",
          ],
        },
        {
          heading: "Who needs PUWER inspections?",
          body: [
            "Any employer, self-employed person or business that provides equipment for work has duties under PUWER. That includes garages, manufacturers, warehouses, farms, schools, hire shops and facilities teams. If your insurer or a client has asked for PUWER records, we can help you get them in place quickly.",
          ],
        },
        {
          heading: "PUWER inspections across the UK",
          body: [
            "We carry out PUWER inspections anywhere in the UK. If you also have lifting equipment, electrical equipment or machinery that needs load testing, we can cover it on the same visit so you have one supplier and one set of records.",
          ],
        },
      ]}
      faqs={FAQS}
      related={[
        { href: "/services/loler-puwer", label: "LOLER thorough examinations" },
        { href: "/services/pat-testing", label: "PAT testing" },
        { href: "/quote?service=puwer", label: "Get a PUWER quote" },
      ]}
      cta={{
        title: "Need PUWER records in place?",
        text: "Tell us roughly what equipment you have and where, and we'll send a fixed price.",
      }}
    />
  );
}
