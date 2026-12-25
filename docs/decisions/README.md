# Decisions

| Choice | Reason | Revisit when |
| --- | --- | --- |
| Static HTML and classic browser scripts | A CV works offline and needs no running application server | Shared editing or remote storage requires an API |
| Tailwind scoped to preview controls | Protect A4 measurements and keep basic builds dependency-free | A component can be shared without changing print geometry |
| Generated release PDFs | Keep binary churn out of reviews | Hosting changes how downloads are served |
| Root guidance plus module guides | Keep agent context focused on files being changed | A repeated review issue reveals missing guidance |
