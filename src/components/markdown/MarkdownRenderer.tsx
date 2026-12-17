"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import type { Element, Root } from "hast";
import type { Options } from "rehype-sanitize";
import DevVaultMermaid from "@/components/devvault/DevVaultMermaid";
import { normalizeMarkdown, isBoxDrawingOrDiagram, formatMonospaceSymbols } from "@/utils/markdownUtils";

export const markdownSanitizeSchema: Options = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    "*": [
      ...(defaultSchema.attributes?.["*"] || []),
      "ariaAtomic",
      "ariaAutoComplete",
      "ariaBusy",
      "ariaChecked",
      "ariaColCount",
      "ariaColIndex",
      "ariaColSpan",
      "ariaControls",
      "ariaCurrent",
      "ariaDescribedBy",
      "ariaDescription",
      "ariaDetails",
      "ariaDisabled",
      "ariaErrorMessage",
      "ariaExpanded",
      "ariaFlowTo",
      "ariaHasPopup",
      "ariaHidden",
      "ariaInvalid",
      "ariaKeyShortcuts",
      "ariaLabel",
      "ariaLabelledBy",
      "ariaLevel",
      "ariaLive",
      "ariaModal",
      "ariaMultiLine",
      "ariaMultiSelectable",
      "ariaOrientation",
      "ariaOwns",
      "ariaPlaceholder",
      "ariaPosInSet",
      "ariaPressed",
      "ariaReadOnly",
      "ariaRelevant",
      "ariaRequired",
      "ariaRoleDescription",
      "ariaRowCount",
      "ariaRowIndex",
      "ariaRowSpan",
      "ariaSelected",
      "ariaSetSize",
      "ariaSort",
      "ariaValueMax",
      "ariaValueMin",
      "ariaValueNow",
      "ariaValueText",
      "className",
      "data*",
      "role",
      "style",
    ],
    ol: [
      ...(defaultSchema.attributes?.ol || []),
      "start",
      "type",
      "reversed",
      "className",
    ],
    li: [...(defaultSchema.attributes?.li || []), "value", "className"],
    code: [...(defaultSchema.attributes?.code || []), "className"],
    img: [
      ...(defaultSchema.attributes?.img || []),
      "className",
      "loading",
      "src",
      "alt",
      "title",
    ],
    iframe: [
      "allow",
      ["allowFullScreen", true],
      "height",
      "loading",
      ["referrerPolicy", "no-referrer"],
      ["sandbox", "allow-scripts", "allow-same-origin", "allow-presentation"],
      "src",
      "title",
      "width",
    ],
    span: [...(defaultSchema.attributes?.span || []), "className", "style"],
    details: ["open", "className"],
    summary: ["className"],
  },
  strip: [
    ...(defaultSchema.strip || []),
    "applet",
    "base",
    "embed",
    "form",
    "link",
    "meta",
    "object",
    "style",
  ],
  tagNames: [
    ...(defaultSchema.tagNames || []),
    "iframe",
    "mark",
    "img",
    "svg",
    "details",
    "summary",
    "kbd",
    "abbr",
    "sup",
    "sub",
  ],
  protocols: {
    ...defaultSchema.protocols,
    href: ["http", "https", "mailto", "tel"],
    src: ["http", "https", "data"],
  },
};

function isAllowedEmbedUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }

  if (url.protocol !== "https:" || url.port) return false;

  const isYoutube =
    (url.hostname === "www.youtube.com" ||
      url.hostname === "www.youtube-nocookie.com") &&
    /^\/embed\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  const isVimeo =
    url.hostname === "player.vimeo.com" &&
    /^\/video\/\d+\/?$/.test(url.pathname);

  return isYoutube || isVimeo;
}

function rehypeSecureEmbeds() {
  return (tree: Root) => {
    const secureEmbeds = (parent: Root | Element) => {
      parent.children = parent.children.filter((child) => {
        if (child.type !== "element") return true;
        if (child.tagName === "iframe") {
          const src = child.properties.src;
          if (typeof src !== "string" || !isAllowedEmbedUrl(src)) {
            return false;
          }

          child.properties = {
            src,
            title:
              typeof child.properties.title === "string"
                ? child.properties.title
                : "Embedded video",
            width: child.properties.width,
            height: child.properties.height,
            allow: "encrypted-media; fullscreen; picture-in-picture",
            allowFullScreen: true,
            loading: "lazy",
            referrerPolicy: "no-referrer",
            sandbox: [
              "allow-scripts",
              "allow-same-origin",
              "allow-presentation",
            ],
          };
        }

        secureEmbeds(child);
        return true;
      });
    };

    secureEmbeds(tree);
  };
}

function rehypeSafeExternalLinks() {
  return (tree: Root) => {
    const addSafeLinkAttributes = (parent: Root | Element) => {
      for (const child of parent.children) {
        if (child.type !== "element") continue;

        if (child.tagName === "a" && typeof child.properties.href === "string") {
          if (!child.properties.href.startsWith("#")) {
            child.properties.target = "_blank";
            child.properties.rel = ["noopener", "noreferrer"];
          }
        }

        addSafeLinkAttributes(child);
      }
    };

    addSafeLinkAttributes(tree);
  };
}

function getMarkdownHeadingText(node: Element): string {
  return node.children
    .map((child) => {
      if (child.type === "text") return child.value;
      if (child.type === "element") return getMarkdownHeadingText(child);
      return "";
    })
    .join("");
}

function rehypeSlugHeadings() {
  return (tree: Root) => {
    const usedSlugs = new Set<string>();

    const addHeadingIds = (node: Root | Element) => {
      for (const child of node.children) {
        if (child.type !== "element") continue;

        if (/^h[1-6]$/.test(child.tagName)) {
          const rawText = getMarkdownHeadingText(child).trim();
          // Generate a clean slug matching common TOC anchor styles
          const baseSlug = rawText
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^\p{L}\p{N}_-]/gu, "")
            .replace(/^-+|-+$/g, "");

          let id = baseSlug;
          let suffix = 0;
          while (id && usedSlugs.has(id)) {
            suffix += 1;
            id = `${baseSlug}-${suffix}`;
          }
          if (id) {
            usedSlugs.add(id);
            child.properties.id = id;
          }
        }

        addHeadingIds(child);
      }
    };

    addHeadingIds(tree);
  };
}

export function extractTextFromChildren(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    return children.map(extractTextFromChildren).join("");
  }
  if (React.isValidElement(children)) {
    return extractTextFromChildren(
      (children.props as { children?: React.ReactNode }).children
    );
  }
  return "";
}

/**
 * Deeply traverses React nodes (including those generated by rehype-highlight)
 * and formats geometric symbols (►, ▼, etc.) with a fixed 1ch width container.
 */
function formatChildrenSymbols(node: React.ReactNode): React.ReactNode {
  if (typeof node === "string") {
    return formatMonospaceSymbols(node);
  }
  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <React.Fragment key={idx}>{formatChildrenSymbols(child)}</React.Fragment>
    ));
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    if (node.props && node.props.children) {
      return React.cloneElement(
        node,
        undefined,
        formatChildrenSymbols(node.props.children)
      );
    }
  }
  return node;
}

/**
 * Code Block Component with Copy Button, Language Badge, and Diagram-Aware Alignment
 */
function MarkdownCodeBlock({
  className,
  children,
  rawCode,
}: {
  className?: string;
  children: React.ReactNode;
  rawCode: string;
}) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || "");
  const lang = match ? match[1] : "";
  const isDiagram = isBoxDrawingOrDiagram(rawCode);

  const handleCopy = () => {
    if (!rawCode) return;
    navigator.clipboard.writeText(rawCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedContent = isDiagram
    ? formatChildrenSymbols(children)
    : children;

  return (
    <div className="group/code relative my-5 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm dark:border-zinc-800 dark:bg-[#0d1117] dark:shadow-xl">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-100 border-b border-slate-200 dark:bg-zinc-900/90 dark:border-zinc-800/80 select-none">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/70 dark:bg-red-500/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70 dark:bg-yellow-500/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-500/70 dark:bg-green-500/60" />
          </div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-zinc-400 ml-2 font-semibold">
            {lang || (isDiagram ? "diagram" : "text")}
          </span>
        </div>

        <button
          onClick={handleCopy}
          type="button"
          className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-xs font-mono text-slate-700 transition hover:bg-slate-200 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-700 dark:hover:text-white"
          title="Copy to clipboard"
        >
          {copied ? (
            <>
              <span className="text-emerald-600 dark:text-emerald-400">✓</span>
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <span>📋</span>
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code / Diagram Body */}
      <div
        className={`overflow-x-auto p-4 font-mono text-xs sm:text-sm text-slate-800 dark:text-[#e6edf3] ${
          isDiagram
            ? "ascii-diagram leading-[1.32] tracking-normal"
            : "leading-relaxed"
        }`}
        style={{
          fontFamily:
            'var(--font-geist-mono), "Cascadia Code", "Cascadia Mono", Consolas, "SF Mono", Menlo, Monaco, "Courier New", monospace',
          fontVariantLigatures: "none",
          letterSpacing: "0",
        }}
      >
        <pre className="!bg-transparent !p-0 !m-0 !border-0 !overflow-visible">
          <code className={className || "font-mono"}>{formattedContent}</code>
        </pre>
      </div>
    </div>
  );
}

export interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({
  content,
  className = "",
}: MarkdownRendererProps) {
  const normalized = React.useMemo(() => normalizeMarkdown(content || ""), [content]);

  return (
    <div className={`devvault-markdown ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeRaw,
          rehypeSecureEmbeds,
          rehypeHighlight,
          [rehypeSanitize, markdownSanitizeSchema],
          rehypeSafeExternalLinks,
          rehypeSlugHeadings,
        ]}
        components={{
          pre({ children }) {
            // Intercept mermaid blocks inside pre and render DevVaultMermaid directly without wrapping <pre>
            if (React.isValidElement(children)) {
              const childProps = children.props as {
                className?: string;
                children?: React.ReactNode;
              };
              if (childProps?.className?.includes("language-mermaid")) {
                const chart = extractTextFromChildren(childProps.children);
                return <DevVaultMermaid chart={chart} />;
              }
            }
            return <>{children}</>;
          },

          code({ className: codeClassName, children, ...props }) {
            const rawCode = extractTextFromChildren(children);
            const match = /language-(\w+)/.exec(codeClassName || "");
            const lang = match ? match[1] : "";

            if (lang === "mermaid") {
              return <DevVaultMermaid chart={rawCode} />;
            }

            // If it contains newlines or has a language tag, treat as a code block
            const isMultiline = rawCode.includes("\n") || Boolean(lang);

            if (isMultiline) {
              return (
                <MarkdownCodeBlock
                  className={codeClassName}
                  rawCode={rawCode}
                >
                  {children}
                </MarkdownCodeBlock>
              );
            }

            // Inline code
            return (
              <code
                className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm text-cyan-800 border border-slate-200 dark:bg-zinc-800/80 dark:text-cyan-200 dark:border-zinc-700/50"
                {...props}
              >
                {children}
              </code>
            );
          },

          ol({ children, start, ...props }) {
            return (
              <ol
                start={start ? Number(start) : undefined}
                className="mb-5 list-decimal pl-6 space-y-1 text-slate-700 dark:text-zinc-300"
                {...props}
              >
                {children}
              </ol>
            );
          },

          ul({ children, ...props }) {
            return (
              <ul
                className="mb-5 list-disc pl-6 space-y-1 text-slate-700 dark:text-zinc-300"
                {...props}
              >
                {children}
              </ul>
            );
          },

          li({ children, ...props }) {
            return (
              <li className="leading-7" {...props}>
                {children}
              </li>
            );
          },

          h1({ children, id, ...props }) {
            return (
              <h1
                id={id}
                className="mb-6 mt-10 text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white border-b border-slate-200 dark:border-zinc-800 pb-3 scroll-mt-24 tracking-tight"
                {...props}
              >
                {children}
              </h1>
            );
          },

          h2({ children, id, ...props }) {
            return (
              <h2
                id={id}
                className="mt-10 mb-4 text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white border-b border-slate-200 dark:border-zinc-800 pb-2 scroll-mt-24 tracking-tight"
                {...props}
              >
                {children}
              </h2>
            );
          },

          h3({ children, id, ...props }) {
            return (
              <h3
                id={id}
                className="mt-8 mb-3 text-xl sm:text-2xl font-semibold text-zinc-950 dark:text-white scroll-mt-24 tracking-tight"
                {...props}
              >
                {children}
              </h3>
            );
          },

          h4({ children, id, ...props }) {
            return (
              <h4
                id={id}
                className="mt-6 mb-2 text-lg sm:text-xl font-medium text-zinc-800 dark:text-zinc-200 scroll-mt-24"
                {...props}
              >
                {children}
              </h4>
            );
          },

          p({ children, ...props }) {
            return (
              <p className="mb-5 leading-7 text-slate-700 dark:text-zinc-300" {...props}>
                {children}
              </p>
            );
          },

          blockquote({ children, ...props }) {
            return (
              <blockquote
                className="border-l-4 border-cyan-600/60 dark:border-cyan-500/60 bg-gradient-to-r from-cyan-50 dark:from-cyan-950/20 to-transparent p-4 sm:p-5 rounded-r-xl italic text-slate-700 dark:text-zinc-300 my-5"
                {...props}
              >
                {children}
              </blockquote>
            );
          },

          table({ children, ...props }) {
            return (
              <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/80">
                <table className="w-full text-left text-xs sm:text-sm" {...props}>
                  {children}
                </table>
              </div>
            );
          },

          thead({ children, ...props }) {
            return (
              <thead
                className="border-b border-slate-200 bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900/80 font-mono text-xs uppercase text-slate-600 dark:text-zinc-400"
                {...props}
              >
                {children}
              </thead>
            );
          },

          th({ children, ...props }) {
            return (
              <th className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-200" {...props}>
                {children}
              </th>
            );
          },

          td({ children, ...props }) {
            return (
              <td className="border-t border-slate-200 dark:border-zinc-800/60 px-4 py-3 text-slate-700 dark:text-zinc-300" {...props}>
                {children}
              </td>
            );
          },

          a({ href, children, ...props }) {
            return (
              <a
                href={href}
                className="text-cyan-700 hover:text-cyan-800 dark:text-cyan-400 dark:hover:text-cyan-300 underline underline-offset-4 decoration-cyan-600/40 dark:decoration-cyan-500/40 hover:decoration-cyan-600 dark:hover:decoration-cyan-400 transition"
                {...props}
              >
                {children}
              </a>
            );
          },

          img({ src, alt, ...props }) {
            const isBadge =
              typeof src === "string" &&
              (src.includes("shields.io") ||
                src.includes("badge") ||
                src.endsWith(".svg"));
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={typeof src === "string" ? src : ""}
                alt={alt || "Illustration"}
                loading={isBadge ? "eager" : "lazy"}
                decoding="async"
                className="inline-block max-w-full align-middle rounded-lg my-3"
                {...props}
              />
            );
          },

          input: ({ checked }) => (
            <input
              type="checkbox"
              checked={Boolean(checked)}
              readOnly
              tabIndex={-1}
              className="mr-2 accent-cyan-400"
              aria-label={checked ? "Completed task" : "Incomplete task"}
            />
          ),
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
