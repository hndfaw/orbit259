import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
    { href: "/services", label: "Services" },
    { href: "/finance", label: "Finance" },
    { href: "/#about", label: "About" },
];

export function BrandLogo() {
    return (
        <Link href="/" className="inline-flex items-center gap-2.5 text-3xl font-black tracking-tight text-[#0A1830]">
            <Image src="/orbit259-mark.svg" alt="" width={38} height={38} sizes="38px" className="shrink-0" />
            <span>Orbit<span className="text-[#1F73E8]">259</span></span>
        </Link>
    );
}

export function SiteHeader() {
    return (
        <header className="sticky top-0 z-50 border-b border-[#E7EDF6] bg-white/95 backdrop-blur">
            <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6 lg:px-8">
                <BrandLogo />

                <nav className="hidden items-center gap-12 text-xl font-medium text-[#46536B] md:flex">
                    {navItems.map((item) => (
                        <Link key={item.href} href={item.href} className="transition-colors hover:text-[#1F73E8]">
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <Link
                    href="/#contact"
                    className="rounded-xl bg-[#0A1830] px-7 py-4 text-lg font-bold text-white transition-colors hover:bg-[#122642]"
                >
                    Contact
                </Link>
            </div>
        </header>
    );
}

export function SiteFooter() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-16 text-[#46536B] md:flex-row md:items-center md:justify-between lg:px-8">
                <BrandLogo />
                <nav className="flex flex-wrap gap-8 text-xl font-medium">
                    {navItems.map((item) => (
                        <Link key={item.href} href={item.href} className="transition-colors hover:text-[#1F73E8]">
                            {item.label}
                        </Link>
                    ))}
                    <Link href="/#contact" className="transition-colors hover:text-[#1F73E8]">
                        Contact
                    </Link>
                </nav>
                <p className="text-lg text-[#9AA8BD]">&copy; {currentYear} Orbit259</p>
            </div>
        </footer>
    );
}

export function MarketingPage({ children }: { children: ReactNode }) {
    return (
        <main className="min-h-screen bg-white text-[#0A1830] selection:bg-[#1F73E8] selection:text-white">
            <SiteHeader />
            {children}
            <SiteFooter />
        </main>
    );
}

export function CTASection() {
    return (
        <section id="contact" className="bg-[#0B1B31]">
            <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-32">
                <div className="max-w-5xl">
                    <h2 className="text-5xl font-black leading-[1.08] tracking-tight text-white md:text-7xl">
                        Let&apos;s find your first high-impact agent.
                    </h2>
                    <p className="mt-8 max-w-4xl text-2xl leading-relaxed text-[#AFC0D8]">
                        Tell us where your team spends its time. We&apos;ll show you what&apos;s worth automating.
                    </p>
                    <Link
                        href="mailto:hello@orbit259.ai"
                        className="mt-14 inline-flex rounded-xl bg-white px-12 py-7 text-2xl font-bold text-[#0A1830] transition-colors hover:bg-[#E8F1FF]"
                    >
                        Book a consultation
                    </Link>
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
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
                <h2 className="text-4xl font-black tracking-tight text-[#0A1830] md:text-6xl">{title}</h2>
                {description ? (
                    <p className="mt-6 max-w-4xl text-2xl leading-relaxed text-[#46536B]">{description}</p>
                ) : null}
            </div>
            {action ? <div className="shrink-0">{action}</div> : null}
        </div>
    );
}

export function NumberBadge({ children }: { children: ReactNode }) {
    return (
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F1FF] text-2xl font-black text-[#1F73E8]">
            {children}
        </div>
    );
}
