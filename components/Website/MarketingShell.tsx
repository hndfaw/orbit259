import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteNavigation } from "./SiteNavigation";

const navItems = [
    { href: "/services", label: "Services" },
    { href: "/finance", label: "Finance" },
    { href: "/#about", label: "About" },
];

export function BrandLogo() {
    return (
        <Link href="/" className="brand-logo" aria-label="Orbit259 home">
            <Image src="/orbit259-mark.svg" alt="" width={34} height={34} sizes="34px" />
            <span>Orbit259</span>
        </Link>
    );
}

export function SiteHeader({ showBrand = true, paperSurface = false }: { showBrand?: boolean; paperSurface?: boolean } = {}) {
    return (
        <header className={`site-header${showBrand ? "" : " site-header-home"}${paperSurface ? " site-header-paper" : ""}`}>
            {showBrand ? <BrandLogo /> : <span aria-hidden="true" />}
            <SiteNavigation />
        </header>
    );
}

export function SiteFooter() {
    return (
        <footer className="site-footer">
            <BrandLogo />
            <nav aria-label="Footer navigation">
                {navItems.map((item) => (
                    <Link key={item.href} href={item.href}>{item.label}</Link>
                ))}
                <a href="mailto:hello@orbit259.ai">Contact</a>
            </nav>
            <p>© {new Date().getFullYear()} Orbit259</p>
        </footer>
    );
}

function ContactAction() {
    return (
        <a
            id="contact"
            className="contact-action"
            href="mailto:hello@orbit259.ai?subject=Hello%20Orbit259"
            aria-label="Contact Orbit259 by email"
            title="Contact Orbit259"
        >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m4 7 8 6 8-6" />
            </svg>
        </a>
    );
}

export function MarketingPage({ children, home = false }: { children: ReactNode; home?: boolean }) {
    return (
        <div className={`marketing-page${home ? " home-page" : ""}`}>
            <SiteHeader showBrand={!home} />
            <main className="site-content">{children}</main>
            <SiteFooter />
            {home ? <ContactAction /> : null}
        </div>
    );
}

export function StillHero() {
    return (
        <section className="still-hero" aria-label="Orbit259">
            <div className="still-mark-position">
                <Image
                    src="/orbit259-mark.svg"
                    alt="Orbit259 rounded navy O with a gold moon"
                    width={400}
                    height={400}
                    priority
                    className="still-mark"
                    sizes="(min-width: 700px) 34vw, 69vw"
                />
                <p className="still-caption">Orbit259 is an independent software studio.</p>
            </div>
        </section>
    );
}

export function PageIntro({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string;
    title: string;
    description: string;
}) {
    return (
        <section className="page-intro">
            <div className="page-container">
                <p className="eyebrow">{eyebrow}</p>
                <h1>{title}</h1>
                <p className="intro-description">{description}</p>
            </div>
        </section>
    );
}

export function CTASection() {
    return (
        <section id="contact-details" className="cta-section">
            <div className="page-container">
                <div>
                    <p className="eyebrow">Let’s talk</p>
                    <h2>Let&apos;s find your first high-impact agent.</h2>
                    <p>Tell us where your team spends its time. We&apos;ll show you what&apos;s worth automating.</p>
                    <Link href="mailto:hello@orbit259.ai?subject=Hello%20Orbit259">Book a consultation <span aria-hidden="true">↗</span></Link>
                </div>
            </div>
        </section>
    );
}

export function SectionHeader({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="section-heading">
            <div>
                <h2>{title}</h2>
                {description ? <p>{description}</p> : null}
            </div>
            {action ? <div className="section-action">{action}</div> : null}
        </div>
    );
}

export function NumberBadge({ children }: { children: ReactNode }) {
    return <span className="number-badge">{children}</span>;
}
