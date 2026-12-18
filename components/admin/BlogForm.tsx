"use client";

import React, { useEffect, useRef, useState, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  addDoc, collection, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";
import { db, storage } from "@/firebase";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import MarkdownRenderer from "@/components/blog/MarkdownRenderer";
import {
  BLOG_CATEGORIES, BLOG_COLLECTION, BlogStatus, estimateReadTime, slugify,
} from "@/lib/blog";

const ACCENT = "#7593b4";

type FormValues = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  authorName: string;
  status: BlogStatus;
  seoTitle: string;
  seoDescription: string;
};

const initialValues: FormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  category: BLOG_CATEGORIES[0],
  tags: [],
  authorName: "Interinest Team",
  status: "Draft",
  seoTitle: "",
  seoDescription: "",
};

type Props = { postId?: string };

const BlogForm: React.FC<Props> = ({ postId }) => {
  const router = useRouter();
  const isEdit = !!postId;

  const [values, setValues] = useState<FormValues>(initialValues);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [hadPublishedAt, setHadPublishedAt] = useState(false);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const inlineImgRef = useRef<HTMLInputElement>(null);

  /* ── load existing post when editing ── */
  useEffect(() => {
    if (!postId) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, BLOG_COLLECTION, postId));
        if (!snap.exists()) {
          toast.error("Post not found");
          router.replace("/dashboard/admin/blogs");
          return;
        }
        const d = snap.data();
        setValues({
          title: d.title || "",
          slug: d.slug || "",
          excerpt: d.excerpt || "",
          content: d.content || "",
          coverImage: d.coverImage || "",
          category: d.category || BLOG_CATEGORIES[0],
          tags: Array.isArray(d.tags) ? d.tags : [],
          authorName: d.authorName || "Interinest Team",
          status: d.status === "Published" ? "Published" : "Draft",
          seoTitle: d.seoTitle || "",
          seoDescription: d.seoDescription || "",
        });
        setSlugTouched(true); // never auto-change an existing slug
        setHadPublishedAt(!!d.publishedAt);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load post");
      } finally {
        setLoading(false);
      }
    })();
  }, [postId, router]);

  const set = <K extends keyof FormValues>(key: K, val: FormValues[K]) =>
    setValues((p) => ({ ...p, [key]: val }));

  const handleTitleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setValues((p) => ({ ...p, title, slug: slugTouched ? p.slug : slugify(title) }));
  };

  /* ── tags ── */
  const addTag = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    setValues((p) => (p.tags.includes(t) ? p : { ...p, tags: [...p.tags, t] }));
    setTagInput("");
  };

  /* ── image upload helpers ── */
  const uploadImage = async (file: File, folder: string): Promise<string> => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) throw new Error("Only JPG, PNG or WebP images are allowed.");
    if (file.size > 5 * 1024 * 1024) throw new Error("Image must be under 5 MB.");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const r = ref(storage, `blogs/${folder}/${Date.now()}-${safeName}`);
    await uploadBytes(r, file);
    return getDownloadURL(r);
  };

  const handleCoverChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadImage(file, "covers");
      set("coverImage", url);
      toast.success("Cover image uploaded");
    } catch (err: any) {
      toast.error(err?.message || "Cover upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

  /* ── markdown toolbar ── */
  const applyFormat = (before: string, after = before, placeholder = "text") => {
    const ta = contentRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + selected + after + value.slice(e);
    set("content", next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  };

  const applyLinePrefix = (prefix: string) => {
    const ta = contentRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    const block = value.slice(lineStart, e) || "Item";
    const prefixed = block
      .split("\n")
      .map((line, i) => (prefix === "1. " ? `${i + 1}. ${line}` : `${prefix}${line}`))
      .join("\n");
    set("content", value.slice(0, lineStart) + prefixed + value.slice(e));
    requestAnimationFrame(() => ta.focus());
  };

  const insertLink = () => {
    const url = window.prompt("Link URL (https://…)");
    if (!url) return;
    applyFormat("[", `](${url})`, "link text");
  };

  const handleInlineImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingInline(true);
    try {
      const url = await uploadImage(file, "content");
      const ta = contentRef.current;
      const pos = ta ? ta.selectionStart : values.content.length;
      const md = `\n\n![${file.name.replace(/\.[^.]+$/, "")}](${url})\n\n`;
      set("content", values.content.slice(0, pos) + md + values.content.slice(pos));
      toast.success("Image inserted");
    } catch (err: any) {
      toast.error(err?.message || "Image upload failed");
    } finally {
      setUploadingInline(false);
    }
  };

  /* ── submit ── */
  const handleSubmit = async (e: FormEvent, forceStatus?: BlogStatus) => {
    e.preventDefault();
    if (saving) return;

    const title = values.title.trim();
    const slug = slugify(values.slug || values.title);
    const status = forceStatus ?? values.status;

    if (!title) return void toast.error("Title is required");
    if (!slug) return void toast.error("A valid URL slug is required");
    if (!values.content.trim()) return void toast.error("Write some content first");
    if (status === "Published") {
      if (!values.excerpt.trim()) return void toast.error("Add a short excerpt before publishing");
      if (!values.coverImage) return void toast.error("Add a cover image before publishing");
    }

    setSaving(true);
    try {
      // slug must be unique
      const dup = await getDocs(query(collection(db, BLOG_COLLECTION), where("slug", "==", slug)));
      if (dup.docs.some((d) => d.id !== postId)) {
        toast.error("Another post already uses this URL slug. Please change it.");
        return;
      }

      const payload: Record<string, any> = {
        title,
        slug,
        excerpt: values.excerpt.trim(),
        content: values.content,
        coverImage: values.coverImage,
        category: values.category,
        tags: values.tags,
        authorName: values.authorName.trim() || "Interinest Team",
        status,
        readTime: estimateReadTime(values.content),
        seoTitle: values.seoTitle.trim(),
        seoDescription: values.seoDescription.trim(),
        updatedAt: serverTimestamp(),
      };
      // stamp the publish date the first time a post goes live
      if (status === "Published" && !hadPublishedAt) payload.publishedAt = serverTimestamp();

      if (isEdit && postId) {
        await updateDoc(doc(db, BLOG_COLLECTION, postId), payload);
        toast.success(status === "Published" ? "Post updated and live" : "Post saved");
      } else {
        await addDoc(collection(db, BLOG_COLLECTION), { ...payload, createdAt: serverTimestamp() });
        toast.success(status === "Published" ? "Post published!" : "Draft saved");
      }
      router.push("/dashboard/admin/blogs");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save post. Check your permissions and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: ACCENT }} />
      </div>
    );
  }

  const toolbarBtn =
    "h-8 min-w-8 px-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition";

  return (
    <form onSubmit={(e) => handleSubmit(e)} className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      {/* ── Main column ── */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={values.title} onChange={handleTitleChange} placeholder="e.g. 5 Budget-Friendly Living Room Ideas" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="slug">URL slug</Label>
            <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 pl-3 text-sm text-slate-400">
              <span className="whitespace-nowrap">/blog/</span>
              <Input
                id="slug"
                value={values.slug}
                // light cleanup while typing (keeps hyphens); full slugify on blur and on save
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-{2,}/g, "-"));
                }}
                onBlur={() => set("slug", slugify(values.slug))}
                className="border-0 bg-transparent text-slate-700 shadow-none focus-visible:ring-0"
              />
            </div>
            {isEdit && values.status === "Published" && (
              <p className="text-xs text-amber-600">Changing the slug of a live post will break existing links to it.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="excerpt">Excerpt</Label>
            <Textarea
              id="excerpt"
              rows={2}
              value={values.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              placeholder="One or two sentences shown on blog cards and in search results."
              maxLength={220}
            />
            <p className="text-xs text-slate-400">{values.excerpt.length}/220</p>
          </div>
        </div>

        {/* Markdown editor */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2">
            <div className="flex flex-wrap items-center gap-0.5">
              <button type="button" className={toolbarBtn} onClick={() => applyLinePrefix("## ")} title="Heading 2">H2</button>
              <button type="button" className={toolbarBtn} onClick={() => applyLinePrefix("### ")} title="Heading 3">H3</button>
              <button type="button" className={toolbarBtn} onClick={() => applyFormat("**", "**", "bold text")} title="Bold"><b>B</b></button>
              <button type="button" className={toolbarBtn} onClick={() => applyFormat("*", "*", "italic text")} title="Italic"><i>I</i></button>
              <button type="button" className={toolbarBtn} onClick={() => applyLinePrefix("- ")} title="Bullet list">• List</button>
              <button type="button" className={toolbarBtn} onClick={() => applyLinePrefix("1. ")} title="Numbered list">1. List</button>
              <button type="button" className={toolbarBtn} onClick={() => applyLinePrefix("> ")} title="Quote">❝</button>
              <button type="button" className={toolbarBtn} onClick={insertLink} title="Link">Link</button>
              <button type="button" className={toolbarBtn} onClick={() => inlineImgRef.current?.click()} disabled={uploadingInline} title="Upload & insert image">
                {uploadingInline ? "Uploading…" : "Image"}
              </button>
              <input ref={inlineImgRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleInlineImage} />
            </div>
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
              {(["write", "preview"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className="rounded-md px-3 py-1 capitalize transition"
                  style={{
                    background: tab === t ? "#fff" : "transparent",
                    color: tab === t ? ACCENT : "#64748b",
                    boxShadow: tab === t ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {tab === "write" ? (
            <textarea
              ref={contentRef}
              value={values.content}
              onChange={(e) => set("content", e.target.value)}
              placeholder={"Write your post in Markdown…\n\n## A heading\n\nSome **bold** text and a [link](https://example.com)."}
              className="block w-full min-h-[460px] resize-y border-0 p-5 font-mono text-sm leading-relaxed text-slate-800 outline-none"
            />
          ) : (
            <div className="min-h-[460px] p-6">
              {values.content.trim() ? (
                <MarkdownRenderer content={values.content} />
              ) : (
                <p className="text-sm text-slate-400">Nothing to preview yet.</p>
              )}
            </div>
          )}

          <div className="flex justify-between border-t border-slate-100 px-4 py-2 text-xs text-slate-400">
            <span>Markdown supported · tables, lists, images, links</span>
            <span>~{estimateReadTime(values.content)} min read · {values.content.trim().split(/\s+/).filter(Boolean).length} words</span>
          </div>
        </div>

        {/* SEO */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">SEO (optional)</h3>
          <div className="space-y-1.5">
            <Label htmlFor="seoTitle">SEO title</Label>
            <Input id="seoTitle" value={values.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} placeholder="Defaults to the post title" maxLength={70} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="seoDescription">Meta description</Label>
            <Textarea id="seoDescription" rows={2} value={values.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} placeholder="Defaults to the excerpt" maxLength={160} />
            <p className="text-xs text-slate-400">{values.seoDescription.length}/160</p>
          </div>
        </div>
      </div>

      {/* ── Side column ── */}
      <div className="space-y-6 lg:sticky lg:top-6 self-start">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Publish</h3>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Status:</span>
            <span
              className="rounded-full px-2.5 py-0.5 font-semibold"
              style={{
                background: values.status === "Published" ? "#dcfce7" : "#f1f5f9",
                color: values.status === "Published" ? "#16a34a" : "#64748b",
              }}
            >
              {values.status}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              disabled={saving}
              onClick={(e) => { void handleSubmit(e as unknown as FormEvent, "Published"); }}
              className="w-full text-white hover:opacity-90"
              style={{ background: ACCENT }}
            >
              {saving ? "Saving…" : values.status === "Published" && isEdit ? "Update & keep live" : "Publish"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={(e) => { void handleSubmit(e as unknown as FormEvent, "Draft"); }}
              className="w-full"
            >
              {values.status === "Published" && isEdit ? "Unpublish (save as draft)" : "Save as draft"}
            </Button>
            <Button type="button" variant="ghost" className="w-full text-slate-500" onClick={() => router.push("/dashboard/admin/blogs")}>
              Cancel
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Cover image</h3>
          {values.coverImage ? (
            <div className="relative overflow-hidden rounded-xl border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={values.coverImage} alt="Cover" className="h-40 w-full object-cover" />
              <button
                type="button"
                onClick={() => set("coverImage", "")}
                className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                aria-label="Remove cover"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
              No cover image
            </div>
          )}
          <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverChange} disabled={uploadingCover} />
          {uploadingCover && <p className="text-xs text-slate-500">Uploading…</p>}
          <div className="space-y-1">
            <Label htmlFor="coverUrl" className="text-xs text-slate-500">…or paste an image URL</Label>
            <Input id="coverUrl" value={values.coverImage} onChange={(e) => set("coverImage", e.target.value)} placeholder="https://…" />
          </div>
          <p className="text-xs text-slate-400">JPG, PNG or WebP · max 5 MB · wide (16:9) works best.</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Details</h3>
          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={values.category}
              onChange={(e) => set("category", e.target.value)}
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#7593b4]"
            >
              {BLOG_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="author">Author name</Label>
            <Input id="author" value={values.authorName} onChange={(e) => set("authorName", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tags">Tags</Label>
            {values.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {values.tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">
                    {t}
                    <button type="button" onClick={() => set("tags", values.tags.filter((x) => x !== t))} aria-label={`Remove ${t}`}>
                      <X className="h-3 w-3 text-slate-500 hover:text-slate-800" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <Input
              id="tags"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(tagInput); } }}
              onBlur={() => addTag(tagInput)}
              placeholder="Type a tag and press Enter"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default BlogForm;
