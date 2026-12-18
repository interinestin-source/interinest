"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc,
} from "firebase/firestore";
import { toast } from "sonner";
import { db } from "@/firebase";
import { Header } from "@/components/admin/Header";
import {
  BLOG_COLLECTION, BlogPost, SEED_POSTS, estimateReadTime, formatBlogDate, serializeBlog,
} from "@/lib/blog";

const ACCENT = "#7593b4";

type Filter = "All" | "Published" | "Draft";

export default function AdminBlogsPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, BLOG_COLLECTION));
      const list = snap.docs.map((d) => serializeBlog(d.id, d.data()));
      // newest first (by created, falling back to updated)
      list.sort(
        (a, b) =>
          (b.createdAt?.seconds ?? b.updatedAt?.seconds ?? 0) -
          (a.createdAt?.seconds ?? a.updatedAt?.seconds ?? 0)
      );
      setPosts(list);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const visible = useMemo(
    () =>
      posts.filter((p) => {
        const okStatus = filter === "All" || p.status === filter;
        const q = search.trim().toLowerCase();
        const okSearch = !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
        return okStatus && okSearch;
      }),
    [posts, filter, search]
  );

  const counts = {
    All: posts.length,
    Published: posts.filter((p) => p.status === "Published").length,
    Draft: posts.filter((p) => p.status === "Draft").length,
  };

  const toggleStatus = async (p: BlogPost) => {
    setBusyId(p.id);
    try {
      const next = p.status === "Published" ? "Draft" : "Published";
      const update: Record<string, any> = { status: next, updatedAt: serverTimestamp() };
      if (next === "Published" && !p.publishedAt) update.publishedAt = serverTimestamp();
      await updateDoc(doc(db, BLOG_COLLECTION, p.id), update);
      toast.success(next === "Published" ? "Post published" : "Post unpublished");
      await load();
    } catch (e) {
      console.error(e);
      toast.error("Failed to update post");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (p: BlogPost) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    setBusyId(p.id);
    try {
      await deleteDoc(doc(db, BLOG_COLLECTION, p.id));
      setPosts((prev) => prev.filter((x) => x.id !== p.id));
      toast.success("Post deleted");
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete post");
    } finally {
      setBusyId(null);
    }
  };

  const seed = async () => {
    setSeeding(true);
    try {
      const existing = new Set(posts.map((p) => p.slug));
      let created = 0;
      // stagger publish dates so the list has a natural order
      for (let i = 0; i < SEED_POSTS.length; i++) {
        const s = SEED_POSTS[i];
        if (existing.has(s.slug)) continue;
        await addDoc(collection(db, BLOG_COLLECTION), {
          ...s,
          status: "Published",
          readTime: estimateReadTime(s.content),
          publishedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        created++;
      }
      toast.success(created ? `${created} sample post${created > 1 ? "s" : ""} added` : "Sample posts already exist");
      await load();
    } catch (e) {
      console.error(e);
      toast.error("Seeding failed — check Firestore rules allow admin writes to 'blogs'");
    } finally {
      setSeeding(false);
    }
  };

  const breadcrumbs = [
    { label: "Home", href: "/dashboard/admin" },
    { label: "Blog" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Header pageTitle="Blog" breadcrumbs={breadcrumbs} />

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">All Posts</h2>
            <p className="text-xs text-slate-500 mt-0.5">Write, publish and manage blog articles shown on the public site</p>
          </div>
          <Link
            href="/dashboard/admin/blogs/add"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
            style={{ backgroundColor: ACCENT }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Post
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {(["All", "Published", "Draft"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="rounded-full px-4 py-1.5 text-xs font-semibold transition"
                style={{
                  background: filter === f ? ACCENT : "#fff",
                  color: filter === f ? "#fff" : "#64748b",
                  border: `1px solid ${filter === f ? ACCENT : "#e2e8f0"}`,
                }}
              >
                {f} ({counts[f]})
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts…"
            className="h-9 min-w-[220px] rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7593b4]"
          />
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-slate-400">
              <svg className="w-5 h-5 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Loading…
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16 px-6">
              <p className="text-sm font-medium text-slate-700 mb-1">No blog posts yet</p>
              <p className="text-xs text-slate-400 mb-5">Create your first post, or add a few sample posts to get started.</p>
              <div className="flex justify-center gap-3">
                <Link
                  href="/dashboard/admin/blogs/add"
                  className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                  style={{ backgroundColor: ACCENT }}
                >
                  Write a post
                </Link>
                <button
                  onClick={seed}
                  disabled={seeding}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                >
                  {seeding ? "Adding…" : "Add sample posts"}
                </button>
              </div>
            </div>
          ) : visible.length === 0 ? (
            <div className="text-center py-16 text-sm text-slate-400">No posts match your filters.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visible.map((p) => (
                <div key={p.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="h-20 w-full flex-shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-32">
                    {p.coverImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.coverImage} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Link href={`/dashboard/admin/blogs/${p.id}`} className="truncate text-sm font-semibold text-slate-800 hover:underline">
                        {p.title || "Untitled"}
                      </Link>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          background: p.status === "Published" ? "#dcfce7" : "#f1f5f9",
                          color: p.status === "Published" ? "#16a34a" : "#64748b",
                        }}
                      >
                        {p.status}
                      </span>
                    </div>
                    <p className="line-clamp-1 text-xs text-slate-500">{p.excerpt}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {p.category} · {p.readTime} min read
                      {p.publishedAt ? ` · Published ${formatBlogDate(p.publishedAt)}` : ""} · /blog/{p.slug}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 flex-wrap gap-2">
                    {p.status === "Published" && (
                      <a
                        href={`/blog/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        View
                      </a>
                    )}
                    <Link
                      href={`/dashboard/admin/blogs/${p.id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => toggleStatus(p)}
                      disabled={busyId === p.id}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-60"
                      style={{ background: "#eef2f7", color: ACCENT }}
                    >
                      {p.status === "Published" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      onClick={() => remove(p)}
                      disabled={busyId === p.id}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {posts.length > 0 && posts.length < 3 && (
          <button onClick={seed} disabled={seeding} className="self-start text-xs text-slate-400 underline hover:text-slate-600">
            {seeding ? "Adding sample posts…" : "Add sample posts"}
          </button>
        )}
      </div>
    </div>
  );
}
