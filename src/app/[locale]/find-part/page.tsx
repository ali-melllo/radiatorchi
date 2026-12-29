import type { Metadata } from "next";
import { ContactCta } from "@/components/landing/contact-cta";
import { PartFinder } from "@/components/sections/part-finder";
import { Stats } from "@/components/sections/stats";
import { resolveLocale } from "@/lib/page";
import { buildMetadata, samePath } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };
const copy = {
  fa: { title: "قطعه‌یاب", text: "خودرو و دسته را انتخاب کنید و قطعه مناسب چانگان CS35 و CS55 را پیدا کنید." },
  en: { title: "Part finder", text: "Pick your car and category to find Changan CS35 and CS55 parts." },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return buildMetadata({ locale, title: copy[locale].title, description: copy[locale].text, paths: samePath("/find-part") });
}

export default async function FindPartPage({ params }: Props) {
  const locale = await resolveLocale(params);
  return (
    <>
      <header className="container-x pt-12">
        <h1 className="text-4xl font-black">{copy[locale].title}</h1>
        <p className="mt-3 text-muted">{copy[locale].text}</p>
      </header>
      <PartFinder />
      <Stats locale={locale} />
      <ContactCta />
    </>
  );
}
