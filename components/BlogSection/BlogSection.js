import React, { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import SectionTitle from "../SectionTitle";
import { BLOG_COLLECTION, serializeBlog, formatBlogDate } from "../../lib/blog";

const ClickHandler = () => {
    window.scrollTo(10, 0);
}

// Homepage "Latest Insights" — shows the 3 newest published posts from Firestore.
// Renders nothing until there is at least one published post (no placeholder content).
const BlogSection = () => {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const snap = await getDocs(query(collection(db, BLOG_COLLECTION), where("status", "==", "Published")));
                const list = snap.docs
                    .map((d) => serializeBlog(d.id, d.data()))
                    .sort((a, b) => (b.publishedAt?.seconds ?? 0) - (a.publishedAt?.seconds ?? 0))
                    .slice(0, 3);
                if (!cancelled) setPosts(list);
            } catch (e) {
                console.error("Blog section load failed", e);
            }
        })();
        return () => { cancelled = true; };
    }, []);

    if (posts.length === 0) return null;

    return (
        <section className="wpo-blog-section section-padding" id="blog">
            {/* Brand-blue overrides for the template's gold accents on blog cards */}
            <style>{`
                #blog .wpo-blog-img .thumb { background: #7593b4; color: #fff; }
                #blog .wpo-blog-content ul li { color: #64748b; }
                #blog .wpo-blog-content ul li:before { background: #7593b4; }
                #blog .wpo-blog-content h2 a:hover { color: #7593b4; }
            `}</style>
            <div className="container">
                <SectionTitle subTitle={'Our Blog'} MainTitle={'Latest Insights'}/>
                <div className="wpo-blog-items">
                    <div className="row">
                        {posts.map((blog) => (
                            <div className="col col-lg-4 col-md-6 col-12" key={blog.id}>
                                <div className="wpo-blog-item">
                                    <div className="wpo-blog-img">
                                        <Link onClick={ClickHandler} href={`/blog/${blog.slug}`}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={blog.coverImage} alt={blog.title} style={{ width: '100%', height: 240, objectFit: 'cover', display: 'block' }} />
                                        </Link>
                                        <div className="thumb">{blog.category}</div>
                                    </div>
                                    <div className="wpo-blog-content">
                                        <ul>
                                            <li>{formatBlogDate(blog.publishedAt)}</li>
                                            <li>By {blog.authorName}</li>
                                        </ul>
                                        <h2><Link onClick={ClickHandler} href={`/blog/${blog.slug}`}>{blog.title}</Link></h2>
                                        <p>{blog.excerpt}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ textAlign: 'center', marginTop: 36 }}>
                        <Link onClick={ClickHandler} href="/blog" style={{ display: 'inline-block', padding: '12px 30px', borderRadius: 12, border: '1.5px solid #7593b4', color: '#7593b4', fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
                            View all articles →
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default BlogSection;
