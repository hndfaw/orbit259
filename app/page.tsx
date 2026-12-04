import { StillHero } from "@/components/Website/MarketingShell";

export default function Home() {
    return (
        <main id="about" className="marketing-page home-page">
            <StillHero />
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
        </main>
    );
}
