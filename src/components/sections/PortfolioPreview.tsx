import Link from "next/link";
import PortfolioCarousel from "@/components/sections/PortfolioCarousel";

export default function PortfolioPreview() {
  return (
    <section className="bg-slate-50 dark:bg-slate-950">
      <div className="container-custom py-24">

        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center scroll-reveal">
          <div className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            Portfolio
          </div>

          <h2 id="recent-projects-heading" className="mt-6 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 md:text-4xl">
            Recent projects
          </h2>

          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Examples of modern, clean websites designed to help businesses stand
            out and get more customers.
          </p>
        </div>

        {/* Cards */}
        <PortfolioCarousel />

        {/* CTA */}
        <div className="mt-12 flex justify-center scroll-reveal">
          <Link href="/portfolio" className="btn-primary">
            View Full Portfolio
          </Link>
        </div>

      </div>
    </section>
  );
}
