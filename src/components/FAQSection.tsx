import Link from "next/link";

const faqs = [
  {
    q: "What pharmaceutical development services does Noralix Labs offer?",
    a: "Formulation development, analytical method development and validation, stability studies, packaging compatibility, API and excipient vendor qualification, CTD Module 3 quality documentation and technology transfer support.",
  },
  {
    q: "Which dosage forms does Noralix Labs develop?",
    a: "Tablets, capsules, injectables, semi-solids (ointments, creams and gels), liquid orals (syrups, suspensions and solutions), and dry powders and sachets.",
  },
  {
    q: "Which ICH guidelines does your work follow?",
    a: "Our work is planned against the relevant ICH guidelines: ICH Q1A(R2) and Q1B for stability, ICH Q2(R2) and Q14 for analytical procedures, and ICH Q8 to Q11 for pharmaceutical development and quality systems.",
  },
  {
    q: "Do you prepare CTD and eCTD dossiers?",
    a: "We prepare CTD-format quality documentation (Module 3) and support dossier compilation in the format your target authority requires. Tell us your target markets and we will confirm what we can provide.",
  },
  {
    q: "Can Noralix Labs support technology transfer?",
    a: "Yes. We prepare technology transfer documentation and support scale-up from development batches toward the receiving manufacturing site.",
  },
  {
    q: "How do I get started?",
    a: "Send a request through the contact or RFQ form with your molecule, dosage form, development stage and target market. We reply by email with next steps.",
  },
] as const;

export function FAQSection() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <div className="text-xs font-semibold tracking-[0.24em] text-[#00c4b4]">
          FAQ
        </div>
        <h2 className="text-balance font-[var(--font-serif)] text-4xl tracking-tight">
          Frequently Asked Questions About Our Pharma CRO Services
        </h2>
        <p className="max-w-2xl text-black/55">
          Quick answers about our pharmaceutical development services, the ICH
          guidelines we work to and our documentation deliverables. Still have a
          question?{" "}
          <Link href="/contact" className="text-[#00a89a] hover:underline">
            Contact us
          </Link>
          .
        </p>
      </div>

      <div className="mt-10 divide-y divide-black/10 rounded-3xl border border-black/10 bg-white/60">
        {faqs.map((item) => (
          <details key={item.q} className="group p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
              <h3 className="text-base font-semibold text-[#0b1a14]">{item.q}</h3>
              <span
                className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full border border-black/10 text-[#0b1a14]/70 transition group-open:border-[#00c4b4]/50 group-open:text-[#00c4b4]"
                aria-hidden="true"
              >
                +
              </span>
            </summary>

            <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-open:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-black/60">
                  {item.a}
                </p>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

