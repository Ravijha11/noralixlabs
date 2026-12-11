"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Clock,
  FileText,
  FlaskConical,
  Layers,
  Package,
  TestTube,
  TrendingDown,
  Truck,
} from "lucide-react";

const services = [
  {
    id: "formulation-development",
    page: "/services/formulation-development",
    title: "Formulation Development and Optimization",
    desc: "Prototype formulation design for tablets, capsules, injectables, semi-solids, liquid orals and dry powders. Includes excipient screening, drug–excipient compatibility evaluation and scale-up strategy with development documentation.",
    Icon: FlaskConical,
    guide: { href: "/blog/tablet-formulation-development-process", label: "Tablet formulation development process" },
  },
  {
    id: "analytical-methods",
    page: "/services/analytical-method-development-validation",
    title: "Analytical Method Development and Validation",
    desc: "Development and validation of HPLC, UV, dissolution and assay methods aligned to ICH Q2(R2) and ICH Q14, including stability-indicating methods, system suitability criteria and method transfer packages.",
    Icon: TestTube,
    guide: { href: "/blog/analytical-method-validation-ich-q2", label: "ICH Q2(R2) validation checklist" },
  },
  {
    id: "packaging-compatibility",
    title: "Packaging Development and Compatibility Studies",
    desc: "Primary and secondary packaging selection and compatibility evaluation, including photostability per ICH Q1B. Extractables/leachables and container-closure integrity testing are coordinated with specialist laboratories where required.",
    Icon: Package,
    guide: { href: "/blog/ich-q1a-stability-studies-guide", label: "Stability and packaging guide" },
  },
  {
    id: "vendor-qualification",
    title: "API/Excipients Vendor Qualification",
    desc: "Documentation-based supplier qualification support: CoA and specification review, risk assessment and vendor qualification reports for APIs and functional excipients.",
    Icon: Truck,
    guide: { href: "/blog/how-to-choose-pharmaceutical-cro", label: "Questions to ask a development partner" },
  },
  {
    id: "cost-reduction",
    title: "Evaluation of Existing Formulation for Cost Reduction",
    desc: "Gap analysis of current formulations to identify excipient substitution, process simplification and batch-size efficiencies, with the regulatory variation impact assessed before any change.",
    Icon: TrendingDown,
    guide: { href: "/blog/tablet-formulation-development-process", label: "Formulation development process" },
  },
  {
    id: "granules-pellets",
    page: "/services/technology-transfer",
    title: "Ready-to-Compress Granules/Pellets",
    desc: "Wet granulation, dry granulation and pelletization development with blend uniformity, flowability and compressibility optimization. Scale-up and transfer documentation included.",
    Icon: Layers,
    guide: { href: "/blog/pharmaceutical-technology-transfer-guide", label: "Technology transfer guide" },
  },
  {
    id: "stability-studies",
    page: "/services/stability-studies",
    title: "Stability Studies (ICH/Regulatory Guidelines)",
    desc: "Stability protocol design, coordination and reporting to ICH Q1A(R2): long-term, intermediate and accelerated conditions (25°C/60% RH, 30°C/65% RH, 30°C/75% RH, 40°C/75% RH) chosen for your target markets, with shelf-life assessment.",
    Icon: Clock,
    guide: { href: "/blog/ich-q1a-stability-studies-guide", label: "ICH Q1A(R2) stability studies guide" },
  },
  {
    id: "regulatory-dossiers",
    page: "/services/dossier-preparation",
    title: "Dossier Preparation and Technology Transfer Support",
    desc: "CTD-format quality documentation (Module 3) and support for dossier compilation in the format your target authority requires, plus technology transfer documentation for the receiving site.",
    Icon: FileText,
    guide: { href: "/blog/ctd-vs-ectd-dossier-guide", label: "CTD vs eCTD dossier guide" },
  },
] as const;

export function ServicesSection({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  const Heading = headingAs;
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
        <div className="space-y-4">
          <div className="text-xs font-semibold tracking-[0.24em] text-[#00c4b4]">
            WHAT WE DO
          </div>
          <Heading className="text-balance font-[var(--font-serif)] text-4xl tracking-tight">
            Pharmaceutical Development Services — From Formulation to Regulatory
            Filing
          </Heading>
          <p className="max-w-xl text-black/55">
            From early formulation decisions to stability, packaging
            compatibility and CTD Module 3 documentation, for tablets,
            capsules, injectables, semi-solids, liquid orals and powders.
          </p>
        </div>

        <div className="glass-card p-6 text-sm text-black/55">
          Deliverables are tailored to your stage and target markets—focused on
          clarity, traceability, and transfer readiness.
        </div>
      </div>

      <motion.div
        className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
      >
        {services.map((service) => {
          const { id, title, desc, Icon, guide } = service;
          const page = "page" in service ? service.page : undefined;
          return (
          <motion.div
            key={title}
            id={id}
            className="glass-card group relative scroll-mt-24 p-6 transition will-change-transform"
            variants={{
              hidden: { opacity: 1, y: 18 },
              show: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.8, ease: [0.17, 0.17, 0.43, 1] }}
            whileHover={{ y: -2 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-black/10 bg-white text-[#00c4b4]">
                <Icon className="h-5 w-5" />
              </div>
              <div className="pointer-events-none translate-x-[-6px] opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100">
                <div className="text-sm text-[#00c4b4]">→</div>
              </div>
            </div>

            <h3 className="mt-4 text-base font-semibold text-[#0b1a14]">{title}</h3>
            <div className="mt-3 h-px w-full bg-black/10" />
            <p className="mt-3 text-sm text-black/55">{desc}</p>
            <Link
              href={guide.href}
              className="relative z-10 mt-4 inline-block text-xs font-medium text-[#00a89a] underline-offset-2 hover:underline"
            >
              Read: {guide.label} →
            </Link>
            {page ? (
              <Link
                href={page}
                className="relative z-10 mt-2 block text-sm font-semibold text-[#0b1a14] underline-offset-2 hover:underline"
              >
                Service details →
              </Link>
            ) : null}

            <div className="pointer-events-none absolute inset-0 border border-black/10 transition duration-200 group-hover:border-[#00c4b4]/40" />
            <div className="pointer-events-none absolute inset-0 opacity-0 shadow-[0_0_30px_rgba(0,196,180,0.12)] transition duration-200 group-hover:opacity-100" />
          </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

