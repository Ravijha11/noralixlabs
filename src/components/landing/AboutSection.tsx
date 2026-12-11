"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Reveal } from "@/components/landing/Section";
import Image from "next/image";
import Link from "next/link";

export function AboutSection({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  const Heading = headingAs;
  const ref = React.useRef<HTMLDivElement | null>(null);


  return (
    <div ref={ref} className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="glass-card overflow-hidden sm:col-span-2">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src="/images/lab-bench.webp"
                  alt="Gloved hand preparing samples on a laboratory bench"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.35),rgba(0,0,0,0.0)_55%)]" />
              </div>
            </div>
            <div className="glass-card overflow-hidden">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/dosage-forms/tablets.webp"
                  alt="Illustration of coated and uncoated tablets"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.28),rgba(0,0,0,0.0)_60%)]" />
              </div>
            </div>

            <div className="glass-card overflow-hidden">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/dosage-forms/injectables.webp"
                  alt="Illustration of injectable vials and a syringe"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.28),rgba(0,0,0,0.0)_60%)]" />
              </div>
            </div>

            <div className="glass-card p-6">
              <div className="text-4xl font-semibold text-[#0b1a14]">
                6
              </div>
              <div className="mt-1 text-sm text-black/55">
                Dosage Form Categories
              </div>
            </div>
            <div className="glass-card p-6">
              <div className="text-4xl font-semibold text-[#0b1a14]">ICH Q1A–Q14</div>
              <div className="mt-1 text-sm text-black/55">Guidelines our work is aligned to</div>
            </div>
            <div className="glass-card p-6 sm:col-span-2">
              <div className="text-4xl font-semibold text-[#0b1a14]">CTD/eCTD</div>
              <div className="mt-1 text-sm text-black/55">
                Module 3 quality documentation support
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="space-y-5">
            <Heading className="text-balance font-[var(--font-serif)] text-4xl tracking-tight">
              About Noralix Labs: a pharmaceutical development partner for generic pharma
            </Heading>
            <p className="text-pretty text-black/55">
              Noralix Labs is a pharmaceutical product development company in India.
              We support small and mid-size generic pharma companies with
              formulation development, analytical method development and
              validation, stability studies, packaging compatibility and CTD
              Module 3 documentation, from a single workstream to a complete
              development program.
            </p>
            <p className="text-pretty text-black/55">
              See our{" "}
              <Link href="/services" className="text-[#00a89a] underline-offset-2 hover:underline">
                pharmaceutical development services
              </Link>
              , the{" "}
              <Link href="/dosage-forms" className="text-[#00a89a] underline-offset-2 hover:underline">
                dosage forms we develop
              </Link>{" "}
              and how we approach{" "}
              <Link href="/quality" className="text-[#00a89a] underline-offset-2 hover:underline">
                quality and data integrity
              </Link>
              .
            </p>
            <div className="flex flex-wrap gap-3">
              {[
                "Formulation optimization",
                "Analytical validation",
                "Packaging compatibility",
                "Stability (ICH-aligned)",
                "CTD/eCTD support",
              ].map((t) => (
                <motion.span
                  key={t}
                  className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-xs text-black/65"
                  initial={{ opacity: 1, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  {t}
                </motion.span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-10 overflow-hidden border-y border-black/10 bg-black/[0.02] py-4">
        <div
          className="marquee whitespace-nowrap text-sm text-[#00a89a]/80"
          tabIndex={0}
          aria-label="Services ticker (focus or hover to pause)"
        >
          <div className="marquee__track" aria-hidden="true">
            <span className="marquee__inner">
              Formulation Development · Analytical Validation · Stability Studies ·
              Regulatory Filing · Technology Transfer · Vendor Qualification ·
            </span>
            <span className="marquee__inner">
              Formulation Development · Analytical Validation · Stability Studies ·
              Regulatory Filing · Technology Transfer · Vendor Qualification ·
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

