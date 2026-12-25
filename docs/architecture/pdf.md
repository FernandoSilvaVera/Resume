# PDF

```mermaid
flowchart LR
  Registry --> Chrome
  Chrome --> A4
  A4 -->|Has activity| Annotations --> Download
  A4 -->|No activity| Download
```

[The builder](../../src/pdf/build-presentations.js) waits for fonts, prints each registered combination and passes activity to [PyMuPDF](../../src/pdf/pdf-calendar.py). Native print works without tooling. [Check page breaks](../testing/README.md) with a long fixture.
