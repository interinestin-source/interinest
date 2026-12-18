// Shared blog helpers + types. Used by the admin editor (App Router) and the public blog pages (Pages Router).

export const BLOG_COLLECTION = "blogs";

export const BLOG_CATEGORIES = [
  "Design Tips",
  "Trends",
  "Budget & Planning",
  "Designer Spotlights",
  "Client Guides",
] as const;

export type BlogStatus = "Draft" | "Published";

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // Markdown
  coverImage: string;
  category: string;
  tags: string[];
  authorName: string;
  status: BlogStatus;
  readTime: number; // minutes
  seoTitle?: string;
  seoDescription?: string;
  publishedAt?: { seconds: number } | null;
  createdAt?: { seconds: number } | null;
  updatedAt?: { seconds: number } | null;
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatBlogDate(ts?: { seconds: number } | null): string {
  if (!ts) return "";
  return new Date(ts.seconds * 1000).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Firestore Timestamps can't cross the getServerSideProps boundary, so we flatten them.
export function serializeBlog(id: string, data: Record<string, any>): BlogPost {
  const ts = (v: any) => (v && typeof v.seconds === "number" ? { seconds: v.seconds } : null);
  return {
    id,
    title: data.title || "",
    slug: data.slug || "",
    excerpt: data.excerpt || "",
    content: data.content || "",
    coverImage: data.coverImage || "",
    category: data.category || "",
    tags: Array.isArray(data.tags) ? data.tags : [],
    authorName: data.authorName || "Interinest Team",
    status: data.status === "Published" ? "Published" : "Draft",
    readTime: data.readTime || 1,
    seoTitle: data.seoTitle || "",
    seoDescription: data.seoDescription || "",
    publishedAt: ts(data.publishedAt),
    createdAt: ts(data.createdAt),
    updatedAt: ts(data.updatedAt),
  };
}

type SeedPost = Omit<BlogPost, "id" | "publishedAt" | "createdAt" | "updatedAt" | "readTime" | "status">;

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

export const SEED_POSTS: SeedPost[] = [
  {
    title: "How to Choose the Right Interior Designer for Your Home",
    slug: "how-to-choose-the-right-interior-designer",
    category: "Client Guides",
    coverImage: img("1618221195710-dd6b41faaea6"),
    authorName: "Interinest Team",
    tags: ["hiring", "interior designers", "home interiors"],
    excerpt:
      "Portfolios, budgets, communication and fit — a practical checklist for finding a designer you will actually enjoy working with.",
    seoTitle: "How to Choose the Right Interior Designer in India | Interinest",
    seoDescription:
      "A practical checklist for hiring an interior designer in India: what to look for in a portfolio, how to talk budget, and the questions to ask before you sign.",
    content: `Hiring an interior designer is one of the biggest decisions in a home project. The right person saves you money, time and stress. The wrong one can leave you with a half-finished flat and a stretched budget. Here is a simple way to choose well.

## 1. Start with a clear brief

Before you talk to anyone, write down:

- **Spaces** you want designed (full home, one room, kitchen only)
- **Budget** you are comfortable with, including a buffer
- **Timeline** — when you need to move in
- **Style** you like — save 10–15 reference images

A clear brief makes every conversation faster and every quote easier to compare.

## 2. Study the portfolio, not just the photos

Pretty photos are easy. Look deeper:

- Does the designer have **completed projects similar to yours** in size and budget?
- Do the projects look different from each other, or do they all look the same?
- Can they show **before/after** shots or floor plans, not just styled final images?

## 3. Match the designer to your budget

A student designer or freelancer can be a great fit for a single room. A studio is usually better for full-home work with civil changes. On Interinest you can filter designers by budget range so you only talk to people who work at your level.

## 4. Ask these questions before you hire

1. Who will actually manage my project day to day?
2. How is the fee structured — fixed, per square foot, or a percentage of cost?
3. What is included: 3D visuals, drawings, vendor coordination, site visits?
4. How many revisions are included?
5. What happens if the timeline slips?

## 5. Check communication early

Notice how quickly they reply and how clearly they explain things. Good communication in the first week usually continues for the whole project.

## 6. Get everything in writing

A short written scope, payment schedule and timeline protects both sides. Pay in stages linked to milestones, never everything upfront.

## Ready to start?

Browse verified designers on Interinest, compare portfolios, and send an enquiry — it takes less than two minutes.`,
  },
  {
    title: "5 Budget-Friendly Living Room Ideas That Look Expensive",
    slug: "budget-friendly-living-room-ideas",
    category: "Design Tips",
    coverImage: img("1586023492125-27b2c045efd7"),
    authorName: "Interinest Team",
    tags: ["living room", "budget", "decor"],
    excerpt:
      "You do not need a huge budget for a living room that feels premium. These five ideas deliver the most impact per rupee.",
    seoTitle: "5 Budget-Friendly Living Room Ideas That Look Expensive | Interinest",
    seoDescription:
      "Five low-cost living room ideas — lighting, paint, textiles, statement walls and smart furniture — that make a space feel designer-made without a big spend.",
    content: `A great living room is about **proportion, light and restraint**, not about spending the most. These five ideas give the biggest visual return for the smallest cost.

## 1. Fix the lighting first

Most living rooms rely on a single bright ceiling light, which flattens everything. Layer your lighting instead:

- Warm **cove or strip lights** along the ceiling edge
- A **floor lamp** beside the sofa
- One or two **table lamps** for evenings

Warm white (around 2700–3000K) instantly feels more premium than harsh daylight bulbs.

## 2. Pick a calm, limited colour palette

Choose **two main colours and one accent**. Soft neutrals — warm white, beige, light grey — make a room feel larger. Add personality through cushions, art and a rug rather than repainting every wall.

## 3. Create one statement wall

Instead of decorating every wall, focus on one: a textured paint, a wooden slat panel, a wallpaper, or a gallery of framed prints. It becomes the focal point and makes the rest of the room feel intentional.

## 4. Invest in textiles

Curtains, rugs and cushions change a room more than people expect.

- Hang curtains **close to the ceiling** to make the room feel taller
- Use a rug large enough for the front legs of your sofa to rest on it
- Mix two or three textures — linen, cotton, jute — for depth

## 5. Choose furniture that earns its space

Pick a **sofa you love** and keep the rest simple. Nesting tables, a storage ottoman and wall-mounted shelves keep the room open and clutter-free, which always looks more expensive.

## A final tip

Declutter before you decorate. Removing half of what is on your surfaces often improves a room more than buying anything new.

Want a designer to plan your space within your budget? Browse designers on Interinest and share your requirements.`,
  },
  {
    title: "Interior Design Trends to Watch in 2026",
    slug: "interior-design-trends-2026",
    category: "Trends",
    coverImage: img("1616486338812-3dadae4b4ace"),
    authorName: "Interinest Team",
    tags: ["trends", "2026", "home decor"],
    excerpt:
      "From warm minimalism to natural materials and smart storage, here are the trends shaping Indian homes this year.",
    seoTitle: "Interior Design Trends to Watch in 2026 | Interinest",
    seoDescription:
      "Warm minimalism, natural materials, layered lighting and smart storage — the interior design trends shaping Indian homes in 2026.",
    content: `Homes are becoming calmer, warmer and more personal. Here are the trends designers on our platform are talking about most.

## Warm minimalism

Pure white and grey spaces are giving way to **warm neutrals** — sand, clay, soft taupe. The look is still clean and uncluttered, but far more comfortable to live in.

## Natural materials

Wood, cane, stone, jute and handwoven textiles are everywhere. They bring texture and a sense of craft, and they age beautifully. Look for **local artisans and materials** — they are often more affordable and more unique.

## Layered, warm lighting

Designers are moving away from a single ceiling light. Expect **cove lighting, wall washers, pendants and table lamps** working together, controlled by dimmers for different moods.

## Smart, hidden storage

Compact city homes need to work hard. Popular solutions include:

- Beds and sofas with built-in storage
- Floor-to-ceiling wardrobes with clean, handle-free fronts
- Foldable and multi-use furniture for work-from-home corners

## Dedicated work and wellness corners

A small desk nook, a reading corner or a plant-filled balcony is now treated as a core part of the plan, not an afterthought.

## Bold accents, quiet backgrounds

Instead of painting every wall bold, designers keep the base calm and use **one confident accent** — a deep green door, a patterned tile backsplash, a statement lamp.

## How to use these trends

You do not need to redo your whole home. Pick one or two ideas that suit your space and budget, and ask your designer how to blend them with what you already own.

Looking for a designer who works in these styles? Explore portfolios on Interinest and filter by style.`,
  },
];
