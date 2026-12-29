import { Count } from "@/components/animations/extras";
import { categories } from "@/data/categories";
import { manufacturers } from "@/data/manufacturers";
import { products } from "@/data/products";
import type { Locale } from "@/types";

export function Stats({ locale }: { locale: Locale }) {
  const fa = locale === "fa";
  const items: [number, string][] = [[manufacturers.length, fa ? "مدل خودرو" : "Car models"], [categories.length, fa ? "دسته قطعات" : "Part categories"], [products.length, fa ? "قطعه در کاتالوگ" : "Parts listed"]];
  return (
    <dl className="container-x grid grid-cols-3 gap-4 py-12 text-center">
      {items.map(([n, label]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-4xl font-black md:text-6xl"><Count to={n} locale={locale} /></dd>
        </div>
      ))}
    </dl>
  );
}
