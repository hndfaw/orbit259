"use client";

import Link from "next/link";
import { useRef, useState } from "react";

const items = [
    { href: "/services", label: "Services" },
    { href: "/finance", label: "Finance" },
    { href: "/#about", label: "About" },
];

export function SiteNavigation() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [isOpen, setIsOpen] = useState(false);

    function openMenu() {
        if (!dialogRef.current?.open) dialogRef.current?.showModal();
        setIsOpen(true);
    }

    function closeMenu() {
        if (dialogRef.current?.open) dialogRef.current.close();
        setIsOpen(false);
    }

    return (
        <>
            <button
                type="button"
                className="menu-toggle"
                aria-label={isOpen ? "Close navigation" : "Open navigation"}
                aria-haspopup="dialog"
                aria-controls="site-menu"
                aria-expanded={isOpen}
                onClick={isOpen ? closeMenu : openMenu}
            >
                <span />
                <span />
            </button>
            <dialog
                ref={dialogRef}
                id="site-menu"
                className="site-menu"
                aria-labelledby="site-menu-title"
                onClose={() => setIsOpen(false)}
                onClick={(event) => {
                    if (event.target === dialogRef.current) closeMenu();
                }}
            >
                <div className="menu-header">
                    <h2 id="site-menu-title">Explore Orbit259</h2>
                    <button type="button" className="close-menu" onClick={closeMenu} aria-label="Close navigation">
                        ×
                    </button>
                </div>
                <nav aria-label="Main navigation">
                    {items.map((item) => (
                        <Link key={item.href} href={item.href} onClick={closeMenu}>
                            {item.label}
                            <span aria-hidden="true">↗</span>
                        </Link>
                    ))}
                    <a href="mailto:hello@orbit259.ai?subject=Hello%20Orbit259" onClick={closeMenu}>
                        Contact
                        <span aria-hidden="true">↗</span>
                    </a>
                </nav>
                <p className="menu-note">An independent software studio.</p>
            </dialog>
        </>
    );
}
