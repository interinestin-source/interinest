import React, { Fragment } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../Navbar/Navbar';
import PageTitle from '../pagetitle/PageTitle';
import Footer from '../footer/Footer';
import Scrollbar from '../scrollbar/scrollbar';

const ACCENT = '#7593b4';

const css = `
.legal-body { font-size: 16px; line-height: 1.8; color: #475569; }
.legal-body h2 { font-size: 22px; font-weight: 700; color: #1e293b; margin: 0 0 14px; scroll-margin-top: 110px; }
.legal-body h3 { font-size: 17px; font-weight: 700; color: #1e293b; margin: 22px 0 8px; }
.legal-body p { margin: 0 0 14px; }
.legal-body ul { list-style: disc; padding-left: 24px; margin: 0 0 16px; }
.legal-body li { margin-bottom: 7px; }
.legal-body a { color: ${ACCENT}; text-decoration: underline; text-underline-offset: 3px; }
.legal-body strong { color: #1e293b; }
.legal-section { padding: 26px 0; border-bottom: 1px solid #f1f5f9; }
.legal-section:first-child { padding-top: 0; }
.legal-section:last-child { border-bottom: 0; padding-bottom: 0; }
.legal-toc a { display: block; padding: 7px 12px; border-radius: 8px; font-size: 13px; color: #64748b; text-decoration: none; line-height: 1.4; }
.legal-toc a:hover { background: #eef2f7; color: ${ACCENT}; }
.legal-note { background: #eef2f7; border-left: 4px solid ${ACCENT}; border-radius: 0 12px 12px 0; padding: 14px 18px; margin: 0 0 16px; font-size: 15px; }
@media (max-width: 991px) { .legal-toc-wrap { display: none; } }
`;

/**
 * Shared layout for Terms & Privacy.
 * sections: [{ id, title, body: JSX }]
 */
const LegalPage = ({ title, pagesub, metaDescription, updated, intro, sections }) => (
  <Fragment>
    <Head>
      <title>{`${title} | Interinest`}</title>
      <meta name="description" content={metaDescription} />
      <meta property="og:title" content={`${title} | Interinest`} />
      <meta property="og:description" content={metaDescription} />
    </Head>
    <style>{css}</style>

    <Navbar />
    <PageTitle pageTitle={title} pagesub={pagesub} />

    <section style={{ background: '#f8f4ec', padding: '56px 0 80px' }}>
      <div className="container">
        <div className="row">
          {/* Table of contents */}
          <div className="col-lg-3 legal-toc-wrap">
            <nav className="legal-toc" style={{ position: 'sticky', top: 100, background: '#fff', borderRadius: 16, padding: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94a3b8', margin: '4px 12px 8px' }}>On this page</p>
              {sections.map((s, i) => (
                <a key={s.id} href={`#${s.id}`}>{i + 1}. {s.title}</a>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="col-lg-9">
            <div className="legal-body" style={{ background: '#fff', borderRadius: 20, padding: 'clamp(22px, 4vw, 44px)', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
              <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 18px' }}>Last updated: {updated}</p>
              {intro && <div className="legal-note">{intro}</div>}

              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="legal-section">
                  <h2>{i + 1}. {s.title}</h2>
                  {s.body}
                </section>
              ))}

              <div style={{ marginTop: 30, paddingTop: 22, borderTop: '1px solid #f1f5f9', display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 14 }}>
                <Link href="/terms">Terms &amp; Conditions</Link>
                <Link href="/privacy">Privacy Policy</Link>
                <Link href="/contact">Contact us</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <Footer ftClass="wpo-site-footer-s2" />
    <Scrollbar />
  </Fragment>
);

export default LegalPage;
