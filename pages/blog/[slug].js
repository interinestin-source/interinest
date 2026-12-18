import React, { Fragment, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/footer/Footer';
import Scrollbar from '../../components/scrollbar/scrollbar';
import MarkdownRenderer from '../../components/blog/MarkdownRenderer';
import { BLOG_COLLECTION, serializeBlog, formatBlogDate } from '../../lib/blog';

export async function getServerSideProps({ params, req, res }) {
  try {
    const snap = await getDocs(
      query(collection(db, BLOG_COLLECTION), where('slug', '==', params.slug), where('status', '==', 'Published'))
    );
    if (snap.empty) return { notFound: true };

    const post = serializeBlog(snap.docs[0].id, snap.docs[0].data());

    // related posts: same category first, then most recent
    let related = [];
    try {
      const all = await getDocs(query(collection(db, BLOG_COLLECTION), where('status', '==', 'Published')));
      related = all.docs
        .map((d) => serializeBlog(d.id, d.data()))
        .filter((p) => p.id !== post.id)
        .map(({ content, ...rest }) => rest)
        .sort((a, b) => {
          const sameA = a.category === post.category ? 1 : 0;
          const sameB = b.category === post.category ? 1 : 0;
          if (sameA !== sameB) return sameB - sameA;
          return (b.publishedAt?.seconds ?? 0) - (a.publishedAt?.seconds ?? 0);
        })
        .slice(0, 3);
    } catch (e) {
      console.error('Related posts failed', e);
    }

    const proto = req.headers['x-forwarded-proto'] || 'http';
    const siteUrl = `${proto}://${req.headers.host}`;

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return { props: { post, related, siteUrl } };
  } catch (e) {
    console.error('Blog post load failed', e);
    return { notFound: true };
  }
}

const BlogPostPage = ({ post, related, siteUrl }) => {
  const [copied, setCopied] = useState(false);

  const url = `${siteUrl}/blog/${post.slug}`;
  const title = post.seoTitle || `${post.title} | Interinest`;
  const description = post.seoDescription || post.excerpt;
  const published = post.publishedAt ? new Date(post.publishedAt.seconds * 1000).toISOString() : undefined;
  const modified = post.updatedAt ? new Date(post.updatedAt.seconds * 1000).toISOString() : published;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description,
    image: post.coverImage ? [post.coverImage] : undefined,
    datePublished: published,
    dateModified: modified,
    author: { '@type': 'Person', name: post.authorName },
    publisher: { '@type': 'Organization', name: 'Interinest' },
    mainEntityOfPage: url,
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) { /* clipboard unavailable */ }
  };

  const shareBtn = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    padding: '8px 16px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff',
    color: '#475569', fontSize: 13, fontWeight: 600, textDecoration: 'none', cursor: 'pointer',
  };

  return (
    <Fragment>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={post.seoTitle || post.title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        {post.coverImage && <meta property="og:image" content={post.coverImage} />}
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      </Head>

      <Navbar />

      <article style={{ background: '#f8f4ec', padding: '48px 0 80px' }}>
        <div className="container" style={{ maxWidth: 860 }}>
          {/* Breadcrumb */}
          <div style={{ marginBottom: 24, fontSize: 13, color: '#94a3b8' }}>
            <Link href="/" style={{ color: '#94a3b8', textDecoration: 'none' }}>Home</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <Link href="/blog" style={{ color: '#94a3b8', textDecoration: 'none' }}>Blog</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: '#1e293b' }}>{post.category}</span>
          </div>

          {/* Header */}
          <header style={{ marginBottom: 28 }}>
            {post.category && (
              <span style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: '#eef2f7', color: '#5a7a9e', marginBottom: 14 }}>
                {post.category}
              </span>
            )}
            <h1 style={{ fontSize: 'clamp(28px, 4.5vw, 42px)', fontWeight: 800, color: '#1e293b', lineHeight: 1.2, margin: '0 0 16px' }}>
              {post.title}
            </h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, fontSize: 14, color: '#64748b' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#7593b4', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>
                  {post.authorName.charAt(0).toUpperCase()}
                </span>
                <strong style={{ color: '#1e293b' }}>{post.authorName}</strong>
              </span>
              {post.publishedAt && <span>· {formatBlogDate(post.publishedAt)}</span>}
              <span>· {post.readTime} min read</span>
            </div>
          </header>

          {post.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImage}
              alt={post.title}
              style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 20, marginBottom: 36, boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}
            />
          )}

          {/* Body */}
          <div style={{ background: '#fff', borderRadius: 20, padding: 'clamp(22px, 4vw, 44px)', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
            <MarkdownRenderer content={post.content} />

            {post.tags.length > 0 && (
              <div style={{ marginTop: 32, paddingTop: 22, borderTop: '1px solid #f1f5f9', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {post.tags.map((t) => (
                  <span key={t} style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: '#eef2f7', color: '#7593b4' }}>#{t}</span>
                ))}
              </div>
            )}

            {/* Share */}
            <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginRight: 4 }}>Share:</span>
              <a style={shareBtn} href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a style={shareBtn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a style={shareBtn} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
              <button type="button" style={shareBtn} onClick={copyLink}>{copied ? 'Copied ✓' : 'Copy link'}</button>
            </div>
          </div>

          {/* CTA */}
          <div style={{ marginTop: 36, borderRadius: 20, padding: '32px 28px', textAlign: 'center', background: 'linear-gradient(135deg, #7593b4 0%, #5a7a9e 60%, #4a6a8e 100%)' }}>
            <h3 style={{ color: '#fff', fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>Looking for the right interior designer?</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, margin: '0 0 20px' }}>
              Compare portfolios and send an enquiry to designers who match your style and budget.
            </p>
            <Link href="/designers" style={{ display: 'inline-block', padding: '12px 28px', borderRadius: 12, background: '#fff', color: '#5a7a9e', fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
              Browse Designers →
            </Link>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <h3 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>Keep reading</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 20 }}>
                {related.map((r) => (
                  <Link key={r.id} href={`/blog/${r.slug}`} style={{ textDecoration: 'none' }}>
                    <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', height: '100%' }}>
                      <div style={{ height: 140, background: '#e2d6c3' }}>
                        {r.coverImage && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.coverImage} alt={r.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                      </div>
                      <div style={{ padding: '14px 16px 16px' }}>
                        <p style={{ fontSize: 11, color: '#94a3b8', margin: '0 0 6px' }}>{r.category} · {r.readTime} min read</p>
                        <p style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', margin: 0, lineHeight: 1.35 }}>{r.title}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      <Footer ftClass="wpo-site-footer-s2" />
      <Scrollbar />
    </Fragment>
  );
};

export default BlogPostPage;
