import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const ACCENT = "#7593b4";

const css = `
.blog-md { font-size: 17px; line-height: 1.8; color: #334155; word-wrap: break-word; }
.blog-md > *:first-child { margin-top: 0; }
.blog-md h1, .blog-md h2, .blog-md h3, .blog-md h4 { color: #1e293b; font-weight: 700; line-height: 1.3; }
.blog-md h1 { font-size: 30px; margin: 40px 0 16px; }
.blog-md h2 { font-size: 25px; margin: 36px 0 14px; }
.blog-md h3 { font-size: 20px; margin: 28px 0 12px; }
.blog-md h4 { font-size: 17px; margin: 24px 0 10px; }
.blog-md p { margin: 0 0 18px; }
.blog-md a { color: ${ACCENT}; text-decoration: underline; text-underline-offset: 3px; }
.blog-md strong { color: #1e293b; font-weight: 700; }
.blog-md ul, .blog-md ol { margin: 0 0 20px; padding-left: 26px; }
.blog-md ul { list-style: disc; }
.blog-md ol { list-style: decimal; }
.blog-md li { margin-bottom: 8px; padding-left: 4px; }
.blog-md blockquote { margin: 24px 0; padding: 14px 22px; border-left: 4px solid ${ACCENT}; background: #eef2f7; border-radius: 0 12px 12px 0; color: #475569; font-style: italic; }
.blog-md blockquote p:last-child { margin-bottom: 0; }
.blog-md img { max-width: 100%; height: auto; border-radius: 14px; margin: 8px 0 22px; display: block; }
.blog-md hr { border: 0; border-top: 1px solid #e2e8f0; margin: 32px 0; }
.blog-md code { background: #f1f5f9; padding: 2px 6px; border-radius: 6px; font-size: 0.9em; }
.blog-md pre { background: #1e293b; color: #e2e8f0; padding: 16px 18px; border-radius: 12px; overflow-x: auto; margin: 0 0 20px; }
.blog-md pre code { background: transparent; padding: 0; color: inherit; }
.blog-md table { width: 100%; border-collapse: collapse; margin: 0 0 22px; font-size: 15px; }
.blog-md th, .blog-md td { border: 1px solid #e2e8f0; padding: 10px 14px; text-align: left; }
.blog-md th { background: #f8fafc; font-weight: 700; color: #1e293b; }
@media (max-width: 640px) { .blog-md { font-size: 16px; } .blog-md h2 { font-size: 22px; } }
`;

type Props = { content: string };

const MarkdownRenderer: React.FC<Props> = ({ content }) => (
  <div className="blog-md">
    <style>{css}</style>
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // external links open in a new tab
        a: ({ href, children }) => {
          const external = !!href && /^https?:\/\//.test(href);
          return (
            <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {children}
            </a>
          );
        },
        // eslint-disable-next-line @next/next/no-img-element
        img: ({ src, alt }) => <img src={typeof src === "string" ? src : ""} alt={alt || ""} loading="lazy" />,
      }}
    >
      {content}
    </ReactMarkdown>
  </div>
);

export default MarkdownRenderer;
