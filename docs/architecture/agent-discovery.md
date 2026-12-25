# Agent discovery

[MyResume](https://github.com/FernandoSilvaVera/MyResume) owns the reference biography. The agent selects the public links and verifies consent. [Resume](../../src/discovery/) formats them and publishes the verified bytes.

```mermaid
flowchart TD
  HTML[HTML head] --> Index[llms.txt]
  HTTP[HTTP Link] --> Index
  PDF[PDF metadata] --> Index
  Index --> Source[Public repository and sections]
  Index --> MD[CV.md]
  HTML --> MD
  PDF --> MD
```

## Choose a publication level

| Scope | Local source record | Result |
| --- | --- | --- |
| Private biography | No public fields | No biography link or copy |
| Link only | `publicMarkdownUrl` | HTML alternate and generated PDF source |
| Republish | Both public URLs and `publishMarkdown: true` | Verified Markdown, directory, Person and website contact |

Follow the [field contract](content.md#public-biography-downloads). A public Git repository alone grants no permission to republish a biography.

## Example

Add these fields to the local source record only for an approved site. Keep provenance and digests intact.

```json
{
  "publicSiteUrl": "https://cv.example.org/",
  "publicMarkdownUrl": "https://example.org/source/CV.md",
  "publishMarkdown": true,
  "publicRepositoryUrl": "https://example.org/source",
  "publicSections": [
    { "title": "Experience", "url": "https://example.org/source/view/CV.md#experience" }
  ],
  "publicProfiles": ["https://github.com/example"]
}
```

Prefer a revision-specific source URL. Point section links at actual headings on rendered pages. A fragment on a raw text file may do nothing. Keep role and section wording in the biography language. Review relative image links before copying Markdown to another origin.

## Release probes

1. Compare both Markdown files with the approved biography. Check the directory, original URL and every section without sign-in.
2. Start from the HTML head, the hosted PDF and the downloaded PDF separately. Check [HTTP behavior](../deployment/README.md#apache-discovery) and [PDF metadata](pdf.md#source-metadata). A text-only reader may only see the domain. External links require a reader with network access.
3. On opt-out, rebuild and remove the previous public copies, managed headers and cached downloads at the destination. Check the old paths from outside.

`llms.txt` follows a [proposal](https://llmstxt.org/). Discovery is optional for clients. Keep the visual CV useful on its own.
