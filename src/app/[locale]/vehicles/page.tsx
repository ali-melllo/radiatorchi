import type { Metadata } from "next";
import { ContactCta } from "@/components/landing/contact-cta";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageHero } from "@/components/shared/page-hero";
import { manufacturers } from "@/data/manufacturers";
import { resolveLocale } from "@/lib/page";
import { buildMetadata, samePath } from "@/lib/seo";
import { Stagger, StaggerItem } from "@/components/animations/motion";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "vehicles" });
  return buildMetadata({ locale, title: t("title"), description: t("text"), paths: samePath("/vehicles") });
}

export default async function VehiclesPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const t = await getTranslations("vehicles");
  return (
    <>
      <PageHero title={t("title")} text={t("text")}>
        <Breadcrumbs items={[{ label: t("title"), href: "/vehicles" }]} />
      </PageHero>
      <Stagger className="container-x grid gap-4 py-12 md:grid-cols-2">
        {manufacturers.map((car) => (
          <StaggerItem key={car.id}>
            <Link href={`/vehicles/${car.id}`} className="block rounded-2xl border border-border p-10 text-2xl font-black transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-xl">
              {car.name[locale]}
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
      <ContactCta />
    </>
  );
}
