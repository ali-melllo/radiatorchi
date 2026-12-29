import { categories } from "@/data/categories";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types";

export function Marquee({ locale }: { locale: Locale }) {
  return (
    <div dir="ltr" className="marquee overflow-hidden py-8">
      <div className="marquee-track flex w-max">
        {[0, 1, 2, 3].map((copy) => (
          <ul key={copy} aria-hidden={copy > 0} className="flex gap-3 pe-3">
            {categories.map((c) => (
              <li key={c.id}><Link tabIndex={copy > 0 ? -1 : undefined} href={`/categories/${c.slug[locale]}`} className="block whitespace-nowrap rounded-full bg-surface-2 px-6 py-3 font-bold transition hover:-rotate-2 hover:bg-brand hover:text-on-brand">{c.name[locale]}</Link></li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
