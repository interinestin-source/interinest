import React, { Fragment, useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import Navbar from '../../components/Navbar/Navbar';
import PageTitle from '../../components/pagetitle/PageTitle';
import Footer from '../../components/footer/Footer';
import Scrollbar from '../../components/scrollbar/scrollbar';
import { BLOG_COLLECTION, BLOG_CATEGORIES, serializeBlog, formatBlogDate } from '../../lib/blog';

const PAGE_SIZE = 9;

export async function getServerSideProps({ res }) {
  let posts = [];
  try {
    const q = query(collection(db, BLOG_COLLECTION), where('status', '==', 'Published'));
    const snap = await getDocs(q);
    posts = snap.docs
      .map((d) => serializeBlog(d.id, d.data()))
      // list cards don't need the full article body
      .map(({ content, ...rest }) => rest)
      .sort((a, b) => (b.publishedAt?.seconds ?? 0) - (a.publishedAt?.seconds ?? 0));
  } catch (e) {
    console.error('Blog list load failed', e);
  }
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  return { props: { posts } };
}

const BlogPage = ({ posts }) => {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categories = useMemo(() => {
    const used = new Set(posts.map((p) => p.category).filter(Boolean));
    const ordered = BLOG_CATEGORIES.filter((c) => used.has(c));
    const extras = [...used].filter((c) => !BLOG_CATEGORIES.includes(c));
    return ['All', ...ordered, ...extras];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [posts, category, search]);

  const shown = filtered.slice(0, visibleCount);

  return (
    <Fragment>
      <Head>
        <title>Interior Design Blog – Tips, Trends & Guides | Interinest</title>
        <meta name="description" content="Interior design tips, trends and practical guides for Indian homes — from choosing a designer to planning your budget." />
        <meta property="og:title" content="Interior Design Blog | Interinest" />
        <meta property="og:description" content="Interior design tips, trends and practical guides for Indian homes." />
        <meta property="og:type" content="website" />
      </Head>

      <Navbar />
      <PageTitle pageTitle="Our Blog" pagesub="Blog" />

      <section style={{ padding: '60px 0 80px', background: '#f8f4ec' }}>
        <div className="container">
          {/* Filter bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 36, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setCategory(cat); setVisibleCount(PAGE_SIZE); }}
                  style={{
                    padding: '8px 20px', borderRadius: 50, border: 'none', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                    background: category === cat ? '#7593b4' : '#fff',
                    color: category === cat ? '#fff' : '#64748b',
                    boxShadow: category === cat ? '0 2px 8px rgba(117,147,180,0.35)' : '0 1px 4px rgba(0,0,0,0.07)',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }}
              style={{ height: 40, border: '1px solid #e2d6c3', borderRadius: 10, padding: '0 14px', fontSize: 13, background: '#fff', minWidth: 220, outline: 'none' }}
            />
          </div>

          {posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#9b8c77' }}>
              <p style={{ fontSize: 18, marginBottom: 6, color: '#64748b', fontWeight: 600 }}>Articles are on the way</p>
              <p style={{ fontSize: 14 }}>We&apos;re writing our first guides. Check back soon!</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#9b8c77' }}>
              <p style={{ fontSize: 16 }}>No articles match your search.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(310px,1fr))', gap: 28 }}>
                {shown.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div style={{ textAlign: 'center', marginTop: 44 }}>
                  <button
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    style={{ padding: '12px 32px', borderRadius: 12, border: '1.5px solid #7593b4', background: 'transparent', color: '#7593b4', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
                  >
                    Load more articles
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Footer ftClass="wpo-site-footer-s2" />
      <Scrollbar />
    </Fragment>
  );
};

function BlogCard({ post }) {
  return (
    <Link href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
      <article
        style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', transition: 'transform 0.2s, box-shadow 0.2s', height: '100%', display: 'flex', flexDirection: 'column' }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.13)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.07)'; }}
      >
        <div style={{ position: 'relative', height: 210, background: '#e2d6c3', overflow: 'hidden' }}>
          {post.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.coverImage} alt={post.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
          {post.category && (
            <span style={{ position: 'absolute', top: 12, left: 12, padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: '#eef2f7', color: '#5a7a9e' }}>
              {post.category}
            </span>
          )}
        </div>
        <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 8px' }}>
            {formatBlogDate(post.publishedAt)}{post.publishedAt ? ' · ' : ''}{post.readTime} min read
          </p>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', margin: '0 0 8px', lineHeight: 1.35 }}>{post.title}</h3>
          <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 16px', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {post.excerpt}
          </p>
          <span style={{ marginTop: 'auto', fontSize: 13, fontWeight: 700, color: '#7593b4' }}>Read article →</span>
        </div>
      </article>
    </Link>
  );
}

export default BlogPage;
