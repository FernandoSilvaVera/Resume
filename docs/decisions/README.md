# Decisions

| Choice | Reason | Revisit when |
| --- | --- | --- |
| [Agent-only management](../../.agents/rules/product.md) | One path for managing facts, settings and publication. Keep the engine independent of editorial decisions. | The owner explicitly changes the product model |
| Local profile input | Agents manage repositories. Builds work offline from the same files and require no Git client. | The owner changes the source model |
| Static HTML and classic browser scripts | A CV works offline and needs no running application server | Delivery requirements change |
| Tailwind scoped to preview controls | Protect A4 measurements and keep basic builds dependency-free | A component can be shared without changing print geometry |
| Generated release PDFs | Keep binary churn out of reviews | Hosting changes how downloads are served |
| Root guidance plus module guides | Keep agent context focused on files being changed | A repeated review issue reveals missing guidance |
