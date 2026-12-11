import Image from "next/image";
import Link from "next/link";

/**
 * Server-rendered hero. A single compressed still (≈55 KB WebP) replaces the
 * former 6 MB background video, and the GSAP intro animation was removed so the
 * H1 and the LCP image paint immediately.
 */
export function HeroSection() {
  return (
    <section className="hero relative h-[100svh] min-h-[560px] overflow-hidden bg-[#080d1a]">
      <Image
        src="/images/hero-lab.webp"
        alt="Gloved hand preparing samples on a pharmaceutical laboratory bench"
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="hero-bg-gradient absolute inset-0 opacity-15 mix-blend-multiply" aria-hidden="true" />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#080d1a]/80 via-[#080d1a]/45 to-transparent"
        aria-hidden="true"
      />

      <div className="absolute inset-0 z-10 flex items-center">
        <div className="w-full px-[6%]">
          <div className="max-w-full sm:max-w-[85%] lg:max-w-[60%] drop-shadow-[0_10px_30px_rgba(0,0,0,0.55)]">
            <h1
              className="font-[var(--font-serif)] text-white"
              style={{ fontSize: "clamp(2.25rem, 5.5vw, 5rem)", lineHeight: 1.05 }}
            >
              Pharmaceutical Product Development{" "}
              <span className="text-[#00c4b4]">for Your Drug Program</span>
            </h1>

            <p className="hero-description mt-5 max-w-2xl text-pretty text-base font-medium text-white/85 sm:text-lg">
              Formulation development, analytical method validation, ICH stability
              studies and CTD dossier support for small and mid-size pharmaceutical
              companies, from India.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/rfq" className="button is-primary inline-flex">
                <span>Request a Quote</span>
                <span className="button_icon-wrap is-premium" aria-hidden="true">
                  <svg viewBox="0 0 8 8" className="h-3 w-3">
                    <path
                      d="M1 4H7M7 4L4 1M7 4L4 7"
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </Link>
              <Link
                href="/services"
                className="inline-flex h-11 items-center rounded-full border border-white/40 px-5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Explore our services
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
