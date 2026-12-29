"use client";

import { useState } from "react";
import { m } from "motion/react";
import { useLocale } from "next-intl";
import { Select } from "@/components/ui/select";
import { categories } from "@/data/categories";
import { manufacturers } from "@/data/manufacturers";
import { products } from "@/data/products";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types";

export function PartFinder() {
  const locale = useLocale() as Locale;
  const t = (fa: string, en: string) => (locale === "fa" ? fa : en);
  const [make, setMake] = useState("");
  const [category, setCategory] = useState("");
  const count = products.filter((p) => (!make || p.vehicleManufacturers?.includes(make)) && (!category || p.categoryId === category)).length;
  return (
    <section className="container-x py-16">
      <div className="rounded-3xl bg-surface p-6 md:p-10">
        <h2 className="text-2xl font-black md:text-3xl">{t("قطعه خودرو خود را پیدا کنید", "Find the part for your car")}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <Select label={t("خودرو", "Car")} value={make} onValueChange={setMake} options={[{ value: "", label: t("همه خودروها", "All cars") }, ...manufacturers.map((c) => ({ value: c.id, label: c.name[locale] }))]} />
          <Select label={t("دسته", "Category")} value={category} onValueChange={setCategory} options={[{ value: "", label: t("همه دسته‌ها", "All categories") }, ...categories.map((c) => ({ value: c.id, label: c.name[locale] }))]} />
          <Link href={`/products?${new URLSearchParams({ ...(make && { make }), ...(category && { category }) })}`} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-on-brand transition hover:scale-[1.03] active:scale-95">
            {t("نمایش قطعات", "Show parts")}
            <m.span key={count} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-full bg-on-brand/20 px-2 text-sm">{count.toLocaleString(locale)}</m.span>
          </Link>
        </div>
      </div>
    </section>
  );
}
