import React, { useState } from 'react';
import Link from "next/link";

const ACCENT = "#7593b4";

// Mirrors exactly the desktop header nav links
const menus = [
    { id: 1, title: 'Home',      link: '/' },
    { id: 2, title: 'About',     link: '/home#about-us' },
    { id: 3, title: 'Designers', link: '/designers' },
    { id: 4, title: 'Projects',  link: '/projects' },
    { id: 5, title: 'Blog',      link: '/blog' },
    { id: 6, title: 'Contact',   link: '/contact' },
];

const MobileMenu = () => {
    const [menuActive, setMenuState] = useState(false);
    const close = () => setMenuState(false);

    return (
        <>
            {/* Backdrop */}
            {menuActive && (
                <div
                    onClick={close}
                    style={{
                        position: 'fixed', inset: 0,
                        background: 'rgba(0,0,0,0.45)',
                        zIndex: 9998,
                    }}
                />
            )}

            {/* Drawer */}
            <div style={{
                position: 'fixed',
                top: 0, left: 0,
                height: '100vh',
                width: 270,
                background: '#fff',
                zIndex: 9999,
                transform: menuActive ? 'translateX(0)' : 'translateX(-100%)',
                transition: 'transform 0.3s ease',
                boxShadow: '4px 0 24px rgba(0,0,0,0.12)',
                display: 'flex',
                flexDirection: 'column',
            }}>
                {/* Header row */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderBottom: '1px solid #f0f0f0',
                }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/images/logo-interinest.png"
                        alt="Interinest"
                        style={{ height: 34, width: 'auto', mixBlendMode: 'multiply' }}
                    />
                    <button
                        onClick={close}
                        aria-label="Close menu"
                        style={{
                            background: '#f5f5f5', border: 'none',
                            borderRadius: '50%', width: 32, height: 32,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', fontSize: 15, color: '#555',
                        }}
                    >
                        ✕
                    </button>
                </div>

                {/* Nav links — same as header */}
                <nav style={{ flex: 1, padding: '8px 0' }}>
                    {menus.map((item) => (
                        <Link
                            key={item.id}
                            href={item.link}
                            onClick={close}
                            style={{
                                display: 'block',
                                padding: '14px 24px',
                                fontSize: 15,
                                fontWeight: 500,
                                color: '#1e293b',
                                textDecoration: 'none',
                                fontFamily: 'inherit',
                                letterSpacing: '0.01em',
                            }}
                            onMouseEnter={e => e.currentTarget.style.color = ACCENT}
                            onMouseLeave={e => e.currentTarget.style.color = '#1e293b'}
                        >
                            {item.title}
                        </Link>
                    ))}
                </nav>

                {/* Login button — same as header */}
                <div style={{ padding: '16px 20px', borderTop: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Link
                        href="/dashboard/login"
                        onClick={close}
                        style={{
                            display: 'block', textAlign: 'center',
                            padding: '11px 0',
                            background: ACCENT, color: '#fff',
                            borderRadius: 10, fontWeight: 600, fontSize: 14,
                            textDecoration: 'none',
                        }}
                    >
                        Login
                    </Link>
                    <Link
                        href="/dashboard/register"
                        onClick={close}
                        style={{
                            display: 'block', textAlign: 'center',
                            padding: '11px 0',
                            border: `1.5px solid ${ACCENT}`, color: ACCENT,
                            borderRadius: 10, fontWeight: 600, fontSize: 14,
                            textDecoration: 'none',
                        }}
                    >
                        Join as Designer
                    </Link>
                </div>
            </div>

            {/* Hamburger button */}
            <button
                type="button"
                onClick={() => setMenuState(true)}
                aria-label="Open menu"
                style={{
                    background: 'transparent',
                    border: 'none',
                    padding: '4px 2px',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'flex-start', justifyContent: 'center',
                    gap: 6, cursor: 'pointer', width: 32, height: 32,
                }}
            >
                <span style={{ display: 'block', width: 24, height: 2, background: ACCENT, borderRadius: 2 }} />
                <span style={{ display: 'block', width: 18, height: 2, background: ACCENT, borderRadius: 2 }} />
                <span style={{ display: 'block', width: 24, height: 2, background: ACCENT, borderRadius: 2 }} />
            </button>
        </>
    );
};

export default MobileMenu;
