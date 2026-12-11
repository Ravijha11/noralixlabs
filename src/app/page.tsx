import type { Metadata } from "next";

import { Section } from "@/components/landing/Section";
import { HeroSection } from "@/components/landing/HeroSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { ExpertiseHomeSection } from "@/components/expertise/ExpertisePageContent";
import { ServicesSection } from "@/components/landing/ServicesSection";
import { WhyUsSection } from "@/components/landing/WhyUsSection";
import { ProcessSection } from "@/components/landing/ProcessSection";
import { ContactSection } from "@/components/landing/ContactSection";
import { FAQSection } from "@/components/FAQSection";
import { LatestGuides } from "@/components/LatestGuides";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pharmaceutical Product Development, India | Noralix Labs",
  absoluteTitle: true,
  description:
    "Formulation development, analytical method validation (ICH Q2(R2)), ICH stability studies and CTD Module 3 support for small and mid-size pharma companies.",
  path: "/",
  ogHeadline: "Pharmaceutical product development for generic pharma",
});

export default function Home() {
  return (
    <div>
      <section id="home" aria-label="Introduction">
        <HeroSection />
      </section>
      <Section id="about" ariaLabel="About Noralix Labs">
        <AboutSection />
      </Section>
      <section
        id="expertise"
        aria-label="Dosage form development"
        className="scroll-mt-16 border-t border-black/10"
      >
        <ExpertiseHomeSection />
      </section>
      <Section
        id="services"
        ariaLabel="Pharmaceutical development services"
        className="border-t border-black/10"
      >
        <ServicesSection />
      </Section>
      <section className="border-t border-black/10" aria-label="Why choose Noralix Labs">
        <WhyUsSection />
      </section>
      <Section
        id="workflow"
        ariaLabel="Pharmaceutical development process"
        className="border-t border-black/10"
      >
        <ProcessSection />
      </Section>
      <section className="border-t border-black/10" aria-label="Pharmaceutical development guides">
        <LatestGuides />
      </section>
      <Section
        id="contact"
        ariaLabel="Contact Noralix Labs"
        className="border-t border-black/10 !min-h-0 overflow-hidden p-0"
      >
        <ContactSection />
      </Section>
      <section className="border-t border-black/10" aria-label="Frequently asked questions">
        <FAQSection />
      </section>
    </div>
  );
}
