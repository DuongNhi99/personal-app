import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

const components: Components = {
  a({ href, children, ...props }) {
    const external = href ? /^https?:\/\//.test(href) : false;
    return (
      <a href={href} {...props} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  img({ src, alt, ...props }) {
    // Article images can come from any host the author links to, so they are
    // rendered as plain lazy images rather than through next/image.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" decoding="async" {...props} />;
  },
  table({ children, ...props }) {
    return (
      <div className="table-scroll" tabIndex={0}>
        <table {...props}>{children}</table>
      </div>
    );
  },
};

/**
 * Renders stored Markdown. Raw HTML in the source is not rendered (the
 * react-markdown default), so content can't inject scripts.
 */
export function Markdown({ source, className }: { source: string; className?: string }) {
  return (
    <div className={cn("article-body prose prose-neutral max-w-none dark:prose-invert md:prose-lg", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeHighlight, { detect: false, ignoreMissing: true }]]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
