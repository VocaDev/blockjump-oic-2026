"use client";
// Public navigation and footer: the landing page and the public verify pages share them, so the public site is one product.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LogIn, Menu, ScanLine, X } from "lucide-react";
import { DiplomarkMark } from "@/components/brand/Mark";
import { LangToggle, useLang } from "../issuer/_ui/lang";
import { InstallButton } from "../_pwa/InstallButton";
import { APP_NAME } from "@/lib/brand";

export function PublicNav({ tone = "dark", links = true }: { tone?: "dark" | "light"; links?: boolean }) {
  const { L } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  const NAV = [
    { href: "/#si-funksionon", label: L("Si funksionon", "How it works") },
    { href: "/#siguria", label: L("Siguria", "Security") },
    { href: "/#institucionet", label: L("Institucionet", "Institutions") },
    { href: "/#studentet", label: L("Studentët", "Students") },
  ];
  return (
    <div className={`p-nav-wrap ${tone} ${scrolled ? "scrolled" : ""} ${open ? "open" : ""}`}>
      <header className="p-nav">
        <Link href="/" className="u-logo" aria-label={L(`${APP_NAME}, faqja kryesore`, `${APP_NAME}, home page`)}><DiplomarkMark size={34} />{APP_NAME}</Link>
        {links && (
          <nav className="p-nav-links" aria-label={L("Seksionet", "Sections")}>
            {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
          </nav>
        )}
        <span className="u-spacer" />
        <div className="p-nav-actions">
          <InstallButton />
          <LangToggle dark={tone === "dark" && !scrolled} />
          <Link className="p-nav-signin" href="/login"><LogIn size={15} aria-hidden />{L("Hyr", "Sign in")}</Link>
          <Link className={`u-btn small ${tone === "dark" && !scrolled ? "cyan" : "primary"}`} href="/v"><ScanLine size={15} aria-hidden />{L("Verifiko", "Verify")}</Link>
        </div>
        <button className="p-nav-burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="p-mnav" aria-label={open ? L("Mbyll menynë", "Close menu") : L("Hap menynë", "Open menu")}>
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </header>
      {open && (
        <div className="p-mnav" id="p-mnav">
          {links && NAV.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}<ArrowRight size={16} aria-hidden /></a>)}
          <div className="p-mnav-foot">
            <LangToggle dark />
            <Link className="u-btn glass" href="/login"><LogIn size={16} aria-hidden />{L("Hyr", "Sign in")}</Link>
            <Link className="u-btn cyan" href="/v"><ScanLine size={16} aria-hidden />{L("Verifiko", "Verify")}</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function PublicFooter() {
  const { L } = useLang();
  return (
    <footer className="p-foot">
      <div className="p-foot-in">
        <div className="p-foot-brand">
          <Link href="/" className="u-logo dark" aria-label={APP_NAME}><DiplomarkMark size={36} />{APP_NAME}</Link>
          <p>{L("Diploma dhe certifikata që kushdo i verifikon me një skanim. Çdo version regjistrohet në Compellio Registry dhe lexohet përsëri nga zinxhiri.", "Diplomas and certificates anyone can verify with one scan. Every version is registered on the Compellio Registry and read back from the chain.")}</p>
          <LangToggle dark />
        </div>
        <div className="p-foot-col">
          <b>{L("Produkti", "Product")}</b>
          <a href="/v">{L("Verifiko një certifikatë", "Verify a certificate")}</a>
          <a href="/#demo">{L("Demonstrimi interaktiv", "Interactive demo")}</a>
          <a href="/#si-funksionon">{L("Si funksionon", "How it works")}</a>
          <a href="/#siguria">{L("Siguria", "Security")}</a>
        </div>
        <div className="p-foot-col">
          <b>{L("Për kë", "Who it is for")}</b>
          <a href="/#institucionet">{L("Universitetet dhe kolegjet", "Universities and colleges")}</a>
          <a href="/#studentet">{L("Studentët dhe të diplomuarit", "Students and graduates")}</a>
          <a href="/login">{L("Punëdhënësit", "Employers")}</a>
          <a href="/login">{L("Akreditori", "The accreditor")}</a>
        </div>
        <div className="p-foot-col">
          <b>{L("Burimet", "Resources")}</b>
          <a href="https://kutia.net/block-jump-kosovo/open-innovation-challenges" target="_blank" rel="noopener noreferrer">BlockJump OIC 2026</a>
          <a href="https://github.com/VocaDev/blockjump-oic-2026" target="_blank" rel="noopener noreferrer">{L("Kodi burimor", "Source code")}</a>
          <a href="/login">{L("Hyrja për stafin", "Staff sign-in")}</a>
        </div>
      </div>
      <div className="p-foot-base">
        <span>© 2026 {APP_NAME} · BlockJump Open Innovation Challenges</span>
        <span>{L("Të dhënat në demo janë sintetike.", "Demo data is synthetic.")}</span>
      </div>
    </footer>
  );
}

/** Adds .in when the element scrolls into view (once). */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}
