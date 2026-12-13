"use client";
// Real screenshots of the running app (seed data, `docker compose up`), in plain phone and laptop outlines.
// No tilt, no glow, no motion: the frames are still pictures. Width and height are set so the page does not jump.
// Images live in web/public/landing/ (WebP, 2x). To refresh them: scripts/landing-shots.mjs.
import { useI18n } from "@/lib/i18n";

/** Screenshot set: one per interface language; "de" uses the English pictures. */
const shotLang = (lang: string) => (lang === "en" || lang === "de" ? "en" : "sq");

export function Phone({ name, alt, priority = false }: { name: string; alt: string; priority?: boolean }) {
  const { lang } = useI18n();
  return (
    <figure className="dv-phone">
      <img src={`/landing/${name}-${shotLang(lang)}.webp`} width={750} height={1500} alt={alt}
        loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : "auto"} />
    </figure>
  );
}

export function Laptop({ name, alt, priority = false }: { name: string; alt: string; priority?: boolean }) {
  const { lang } = useI18n();
  return (
    <figure className="dv-laptop">
      <div className="dv-lid">
        <img src={`/landing/${name}-${shotLang(lang)}.webp`} width={1440} height={900} alt={alt}
          loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : "auto"} />
      </div>
      <div className="dv-base" aria-hidden />
    </figure>
  );
}

/** Hero: the same valid certificate on a laptop and on a phone. */
export function HeroDevices() {
  const { t } = useI18n();
  return (
    <div className="dv-hero">
      <Laptop name="laptop-valid" alt={t("landing.shot.laptop")} priority />
      <Phone name="phone-valid" alt={t("landing.shot.phone")} priority />
    </div>
  );
}
