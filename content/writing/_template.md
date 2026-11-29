---
# Copy this file to content/writing/<your-article-slug>.md (lowercase words
# with dashes; the file name becomes the URL writing/<slug>.html), fill it in,
# then run `npm run social` (preview image) and `npm run build`.
# Files that start with "_", like this one, are never published.
title: A specific, plain-language title
summary: |
  One or two sentences. This is the search-result snippet and the text under
  the title in a LinkedIn preview, so lead with the point.
# Publication date, as YYYY-MM-DD. Add `updated:` when you revise it later.
date: YYYY-MM-DD
# Topics, shown under the article; the first one is the label above the title.
tags: [Cloud migration, AWS]
# Optional: case studies this article draws on, as project/slug.
# related: [partner-engagements/media-cross-region-map-migration]
# Optional: once you post it on LinkedIn, paste the post's URL here and
# rebuild; the article then links to the discussion.
# linkedin: https://www.linkedin.com/posts/...
# Set to true to keep a work-in-progress article out of the build.
draft: true
---

Open with the problem in two or three sentences: who had it, why it mattered.

## A heading for each main point

Plain paragraphs. **Bold**, *italic*, `code`, and [links](../case-studies/index.html)
work as in the case studies. Link to a case study with ../case-studies/<project>/<slug>.html.

- Lists use "- " or "1. ".

> A short quote or the one sentence you want people to remember.

![Describe the image for screen readers](../assets/writing/your-article-slug/diagram.png "Optional caption")

```bash
# Code blocks keep their formatting.
aws sts get-caller-identity
```

## What to take away

End with the lesson, not a sales pitch: the site stays a portfolio.
