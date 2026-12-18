import { Header } from "@/components/admin/Header";
import BlogForm from "@/components/admin/BlogForm";

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const breadcrumbs = [
    { label: "Home", href: "/dashboard/admin" },
    { label: "Blog", href: "/dashboard/admin/blogs" },
    { label: "Edit Post" },
  ];
  return (
    <div className="min-h-screen bg-slate-50">
      <Header pageTitle="Edit Blog Post" breadcrumbs={breadcrumbs} />
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BlogForm postId={id} />
      </div>
    </div>
  );
}
