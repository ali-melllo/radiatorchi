import type { Metadata } from "next";
import { ContactCta } from "@/components/landing/contact-cta";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageHero } from "@/components/shared/page-hero";
import { manufacturers } from "@/data/manufacturers";
import { resolveLocale } from "@/lib/page";
import { buildMetadata, samePath } from "@/lib/seo";
import { ProductCard } from "@/components/product/product-card";
import { getProducts } from "@/lib/products";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => manufacturers.map((c) => ({ slug: c.id }));

async function load(params: Props["params"]) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const car = manufacturers.find((c) => c.id === slug);
  if (!car) notFound();
  const t = await getTranslations({ locale, namespace: "vehicles" });
  return { locale, car, t, title: t("parts", { car: car.name[locale] }) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, car, t, title } = await load(params);
  return buildMetadata({ locale, title, description: `${title}. ${t("text")}`, paths: samePath(`/vehicles/${car.id}`) });
}

export default async function VehiclePage({ params }: Props) {
  const { locale, car, t, title } = await load(params);
  const items = getProducts().filter((p) => p.vehicleManufacturers?.includes(car.id));
  return (
    <>
      <PageHero title={title} text={t("text")}>
        <Breadcrumbs items={[{ label: t("title"), href: "/vehicles" }, { label: car.name[locale], href: `/vehicles/${car.id}` }]} />
      </PageHero>
      <ul className="container-x grid grid-cols-2 gap-3 py-12 xl:grid-cols-3">
        {items.map((p) => <li key={p.id}><ProductCard product={p} locale={locale} /></li>)}
      </ul>
      <ContactCta />
    </>
  );
}
