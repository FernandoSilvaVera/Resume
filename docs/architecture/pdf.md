# PDF

```mermaid
flowchart LR
  Registry --> Chrome
  Chrome --> A4
  A4 --> Enrich --> Download
```

[The builder](../../src/pdf/build-presentations.js) waits for fonts, prints each registered combination and passes headings, activity, selected icon credits and public source links to [PyMuPDF](../../src/pdf/enrich.py). The generated PDF keeps the credits in its subject metadata. Native print works without tooling. [Check page breaks](../testing/README.md) with a long fixture.

All generated downloads pass through PyMuPDF. For multiword names and section headings, a Unicode `ActualText` span preserves spaces lost to tight letter spacing. Only complete text runs matching the HTML heading text qualify, including repeated headings. Leave split runs and unknown stream layouts untouched. Keep the original text, positions and tags.

## Source metadata

For a [public biography](content.md#public-markdown-link), generated downloads include the Markdown URL in the PDF subject and XMP Dublin Core source. For a link-only biography, expect `publicMarkdownUrl`. When the site republishes the biography, expect the site's own `/CV.md` URL. Related URLs point to the site, directory and approved repository when available. Icon credits remain in the subject. A native browser print may omit metadata. Keep the website contact readable as text.

## Reading order

Playwright requests tagged PDF output from Chromium. Keep the structure tree through enrichment. Keep the role specialty and activity caption compatible with readers that skip Em and Strong tags.

For side-by-side layouts, the paginator places the main column first on each printed sheet. CSS Grid keeps it on the right. After printing, the preview returns to its original order. Wide layouts keep the introduction above the content.

Each timeline article contains two semantic groups. The first keeps the organization or project, sector and dates together. The second keeps the role, description, achievements and technologies together when present. Preserve the heading and list semantics inside these groups.

Verify the enriched download using the [PDF suite](../testing/README.md). Read text in content order. Readers that sort by coordinates may interleave adjacent columns even with tags. For a public CV, use the [Markdown source](#source-metadata) to resolve ambiguous associations.
