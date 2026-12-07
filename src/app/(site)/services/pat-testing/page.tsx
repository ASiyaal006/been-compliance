import type { Metadata } from "next";
import { ServiceLanding } from "@/components/site/service-landing";
import { pageMetadata } from "@/lib/seo";

const PATH = "/services/pat-testing";

export const metadata: Metadata = pageMetadata({
  title: "PAT Testing for Businesses UK",
  description:
    "PAT testing for offices, workshops, care homes, shops and sites across the UK. Every appliance labelled and recorded, certificates online and reminders before the next test.",
  path: PATH,
});

const FAQS = [
  {
    q: "Is PAT testing a legal requirement?",
    a: "The law does not use the words PAT testing, but the Electricity at Work Regulations 1989 require electrical equipment at work to be maintained so it does not cause danger. Inspecting and testing portable appliances is the usual way to show you have done that, and many insurers and landlords expect records.",
  },
  {
    q: "How often should appliances be PAT tested?",
    a: "There is no single legal interval. It depends on the type of appliance and where it is used. Equipment on construction sites or in workshops needs checking far more often than a desktop computer in an office. We follow the IET Code of Practice and recommend an interval for each item.",
  },
  {
    q: "What happens if an appliance fails?",
    a: "We label it as failed, tell you on the day and explain why. Often the fix is simple, such as a new plug or fuse. Your report lists every failed item so nothing is put back into use by mistake.",
  },
  {
    q: "Will testing disrupt my team?",
    a: "Very little. We agree a time with you and test appliances one at a time, so most items are only unplugged for a few minutes.",
  },
  {
    q: "Do you cover my area?",
    a: "Yes. We carry out PAT testing across the UK. Send us your postcode and a rough number of appliances for a fixed price.",
  },
];

export default function PatTestingPage() {
  return (
    <ServiceLanding
      path={PATH}
      eyebrow="PAT testing, UK-wide"
      heading="PAT testing for businesses across the UK"
      intro="Portable appliance testing for offices, workshops, care homes, shops, schools and sites. Every appliance is labelled and recorded, and your certificates live online with reminders before the next test is due."
      highlights={[
        "Visual inspection and electrical tests on every appliance",
        "Pass or fail label on each item",
        "A full appliance register and certificate, the same day",
        "Records online, with email reminders before the next test",
      ]}
      quoteService="pat"
      schema={{
        name: "PAT testing",
        serviceType: "Portable appliance testing",
        description:
          "In-service inspection and testing of portable electrical equipment for UK businesses, with labels, an appliance register, online certificates and reminders.",
      }}
      sections={[
        {
          heading: "What is PAT testing?",
          body: [
            "PAT testing, or portable appliance testing, is the inspection and testing of electrical equipment that plugs into the mains. It finds faults such as damaged cables, poor earth connections and failed insulation before they cause a shock or a fire.",
            "Each appliance gets a visual inspection and, where needed, electrical tests such as earth continuity, insulation resistance and polarity of leads. The results go on a register so you can show your insurer, landlord or an inspector what was tested and when.",
          ],
        },
        {
          heading: "What we test",
          points: [
            "Kettles, microwaves, fridges and kitchen appliances",
            "Computers, monitors, printers and chargers",
            "Power tools, extension leads and site equipment (110V and 230V)",
            "Heaters, fans, vacuum cleaners and cleaning equipment",
            "Medical and care equipment such as hoists and profiling beds (electrical safety only)",
          ],
        },
        {
          heading: "Who needs PAT testing?",
          body: [
            "Any business with electrical equipment used by staff or the public: offices, shops, garages, care homes, schools, hotels, landlords of furnished lets, and construction sites. If you also have lifting equipment or machinery, we can carry out LOLER and PUWER inspections on the same visit.",
          ],
        },
      ]}
      faqs={FAQS}
      related={[
        { href: "/services/puwer-inspection", label: "PUWER inspections" },
        { href: "/services/loler-puwer", label: "LOLER thorough examinations" },
        { href: "/quote?service=pat", label: "Get a PAT testing quote" },
      ]}
      cta={{
        title: "PAT testing due?",
        text: "Tell us roughly how many appliances you have and where, and we'll send a fixed price.",
      }}
    />
  );
}
