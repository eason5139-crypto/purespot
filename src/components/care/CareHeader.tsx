import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CareToolNav } from "./CareToolNav";

export function CareHeader({
  title,
  description,
  nextHref,
  nextLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  nextHref: string;
  nextLabel: string;
}) {
  return (
    <header className="care-experience-header">
      <div className="page-shell">
        <CareToolNav />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="editorial-title text-4xl sm:text-6xl">{title}</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#e3edf1]">
              {description}
            </p>
          </div>
          <Link
            href={nextHref}
            className="care-next"
          >
            {nextLabel}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </header>
  );
}
