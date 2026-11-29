/**
 * Writing: short articles from content/writing/<slug>.md.
 *
 *   content/writing/<slug>.md  →  writing/<slug>.html
 *                              →  writing/index.html (all articles, newest first)
 *                              →  the homepage "Writing" section (latest three)
 *
 * Nothing is generated while there are no published articles, and the
 * Writing link appears in the navigation only once there is one (SITE_META).
 * Each article carries the tags LinkedIn and search engines read for a
 * preview (og:*, BlogPosting JSON-LD) and a share row (shareLinks).
 */
import { esc, inline, jsonLd } from "./html.mjs";
import {
  SITE,
  HEAD_SECURITY,
  docTitle,
  metaDescription,
  siteTopNav,
  siteFooter,
  timeTag,
  breadcrumbLd,
  shareLinks,
  relatedLinks,
} from "./render.mjs";

const AUTHOR = {
  "@type": "Person",
  name: "Prudhvi Raj Anupoju",
  url: `${SITE}/`,
  sameAs: ["https://www.linkedin.com/in/prudhvi-raj-anupoju/", "https://github.com/anupojuprudhvi"],
};

/** Shared <head>: one place for the security policy, fonts, and preview tags. */
function head({ title, summary, canonical, ogImage, up, type = "website", extra = "", ld = [] }) {
  const description = esc(metaDescription(summary));
  return `  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${HEAD_SECURITY}
    <title>${esc(docTitle(title))}</title>
    <meta name="description" content="${description}" />
    <meta name="author" content="Prudhvi Raj Anupoju" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="Prudhvi Raj Anupoju" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${SITE}/${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${SITE}/${ogImage}" />${extra}
    <link rel="alternate" type="application/rss+xml" title="Prudhvi Raj Anupoju — Case Studies &amp; Learning Paths" href="${SITE}/feed.xml" />
    <link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml" />
    <script src="${up}assets/theme.js"></script>
    <link rel="preload" href="${up}assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="${up}assets/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${up}assets/site.css" />
    <link rel="stylesheet" href="${up}assets/deepdive.css" />
    <link rel="stylesheet" href="${up}assets/writing.css" />
    ${ld.map((value) => `<script type="application/ld+json">${typeof value === "string" ? value : jsonLd(value)}</script>`).join("\n    ")}
  </head>`;
}

/** "16 Sep 2026 · 6 min read" (plus the update date when there is one). */
function postMeta(post) {
  return [
    timeTag(post.date),
    `${post.minutes} min read`,
    post.updated ? `Updated ${timeTag(post.updated)}` : "",
  ]
    .filter(Boolean)
    .join('<span aria-hidden="true"> · </span><span class="sr-only">, </span>');
}

/** One row in an article list (writing index and homepage). */
export function postRow(post, { prefix = "" } = {}) {
  return `<li class="post-row">
              <a href="${esc(prefix + post.url)}">
                <span class="post-row-date">${timeTag(post.date)}</span>
                <span class="post-row-main">
                  <strong>${inline(post.title)}</strong>
                  <span class="post-row-summary">${inline(post.summary)}</span>
                </span>
                <span class="post-row-meta">${post.minutes} min read</span>
              </a>
            </li>`;
}

/** Homepage section: the latest three articles, or nothing at all. */
export function writingHomeSection(posts) {
  if (!posts.length) return "";
  return `      <section id="writing">
        <div class="wrap">
          <div class="section-head">
            <div>
              <p class="eyebrow">Writing</p>
              <h2>Notes from the work.</h2>
            </div>
            <p><a class="text-link" href="writing/index.html">All articles <span aria-hidden="true">→</span></a></p>
          </div>
          <ol class="post-list">
            ${posts.slice(0, 3).map((p) => postRow(p)).join("\n            ")}
          </ol>
        </div>
      </section>
`;
}

export function writingIndexPage(posts) {
  const up = "../";
  const canonical = `${SITE}/writing/`;
  const summary = "Articles on AWS platforms, cloud migration, delivery pipelines, and operations, written from the work in the case studies.";
  const list = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Writing — Prudhvi Raj Anupoju",
    url: canonical,
    description: summary,
    blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE}/${p.url}`, datePublished: p.date })),
  };
  return `<!doctype html>
<html lang="en" data-theme="light">
${head({ title: "Writing", summary, canonical, ogImage: "og-image.png", up, ld: [breadcrumbLd([["Home", `${SITE}/`], ["Writing", canonical]]), list] })}
  <body class="deepdive post-page">
    <a class="skip-link" href="#main">Skip to content</a>
${siteTopNav({ up, active: "writing" })}
    <main id="main">
      <header class="post-index-head">
        <div class="wrap">
          <p class="eyebrow">Writing</p>
          <h1>Notes from the work.</h1>
          <p class="post-lede">${esc(summary)}</p>
          <p class="post-index-links"><a class="text-link" href="${SITE}/feed.xml">Follow by RSS</a><span aria-hidden="true"> · </span><a class="text-link" href="https://www.linkedin.com/in/prudhvi-raj-anupoju/" target="_blank" rel="noopener noreferrer">Follow on LinkedIn<span class="sr-only"> (opens in a new tab)</span></a></p>
        </div>
      </header>
      <div class="wrap post-index">
        <ol class="post-list">
            ${posts.map((p) => postRow(p, { prefix: up })).join("\n            ")}
        </ol>
      </div>
    </main>
${siteFooter({ up })}
  </body>
</html>
`;
}

/** `older` and `newer` are the neighbouring articles by date, for the pager. */
export function writingPostPage(post, { older, newer } = {}) {
  const up = "../";
  const canonical = `${SITE}/${post.url}`;
  const tags = post.tags || [];
  const extra = [
    `\n    <meta property="article:published_time" content="${esc(post.date)}" />`,
    post.updated ? `\n    <meta property="article:modified_time" content="${esc(post.updated)}" />` : "",
    ...tags.map((t) => `\n    <meta property="article:tag" content="${esc(t)}" />`),
  ].join("");
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    url: canonical,
    mainEntityOfPage: canonical,
    image: `${SITE}/${post.ogImage}`,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    keywords: tags.join(", "),
    wordCount: post.words,
    author: AUTHOR,
    publisher: { "@type": "Person", name: "Prudhvi Raj Anupoju" },
  };
  const pager = [
    older ? `<a href="${esc(older.slug)}.html">← ${esc(older.title)}</a>` : `<a href="index.html">← All writing</a>`,
    newer ? `<a href="${esc(newer.slug)}.html">${esc(newer.title)} →</a>` : "",
  ]
    .filter(Boolean)
    .join("\n        ");
  const related = post.related.length
    ? `
      <div class="wrap post-wrap">
        ${relatedLinks("Where this came from", post.related.map((d) => ({ href: up + d.url, eyebrow: d.projectName, title: d.nav || d.title, summary: d.summary })))}
      </div>`
    : "";
  return `<!doctype html>
<html lang="en" data-theme="light">
${head({
  title: post.title, summary: post.summary, canonical, ogImage: post.ogImage, up, type: "article", extra,
  ld: [breadcrumbLd([["Home", `${SITE}/`], ["Writing", `${SITE}/writing/`], [post.title, canonical]]), article],
})}
  <body class="deepdive post-page">
    <a class="skip-link" href="#main">Skip to content</a>
${siteTopNav({ up, active: "writing" })}
    <main id="main">
      <nav class="breadcrumb-bar" aria-label="Breadcrumb">
        <div class="wrap">
          <a class="back-link back" href="index.html">← All writing</a>
        </div>
      </nav>
      <article class="post">
        <header class="post-head">
          <div class="wrap post-wrap">
            <p class="eyebrow">${esc(tags[0] || "Writing")}</p>
            <h1>${inline(post.title)}</h1>
            <p class="post-lede">${inline(post.summary)}</p>
            <p class="post-meta">${postMeta(post)}</p>
          </div>
        </header>
        <div class="wrap post-wrap post-body">
${post.bodyHtml}
        </div>
        <div class="wrap post-wrap post-foot">${tags.length ? `
          <ul class="post-tags" aria-label="Topics">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
          ${shareLinks(canonical, { label: "Share this article", discussion: post.linkedin || "" })}
        </div>
      </article>${related}
      <aside class="next-study wrap post-wrap" aria-label="More writing">
        ${pager}
      </aside>
      <div class="closing">
        <div class="wrap">
          <h2>Questions about this article?</h2>
          <p>Happy to go deeper on any part of it: the reasoning, the trade-offs, or the work behind it.</p>
          <a class="cta" href="mailto:anupojuprudhvi@gmail.com">anupojuprudhvi@gmail.com</a>
        </div>
      </div>
    </main>
${siteFooter({ up })}
  </body>
</html>
`;
}

/** Word count for JSON-LD. */
export function postWords(html) {
  return html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
}
