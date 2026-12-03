# ADR 0002 — Bounded engineering labs

**Status** Accepted. **Reviewed** 3 December 2026.

## Context

The portfolio needs demonstrations that can be reproduced without a paid workspace or a production dataset. Visitors should be able to inspect working scenarios even when client-side scripting is disabled.

## Decision

Generate a static default and a small form for each scenario. A shared browser module validates input and runs the selected model. The SQL pages publish results and query plans produced by SQLite against a synthetic fixture at build time. CDC, Spark and cloud service pages explain the runtime or isolation assumptions of each model.

## Alternatives

A DuckDB-Wasm or SQLite-Wasm editor would provide arbitrary local SQL and a broader exercise surface. It also adds dependency, memory and accessibility testing needs. A remote runner would add code isolation, abuse prevention and privacy requirements. This ADR leaves both as separate implementation decisions.

## Consequences

Every lab runs without an account, and no lab submits form inputs. The browser modules load only on lab pages. Browser output reports illustrative calculations or predefined SQLite results. Managed cloud behavior, cost and performance require their own approved implementation and measurement.
