# ADR 0001: Generate static pages from structured evidence

Accepted on 2 December 2026.

The existing root HTML works with ordinary static hosts but uses duplicate markup and tab state to represent different audiences. Astro would provide component rendering and content collections at the cost of migrating the build and maintaining more dependencies. Next.js static export could work with a repository base path but adds a runtime-oriented framework for a site with no backend. A small Node generator preserves the deployment model, allows independent URLs and shared templates, and keeps the browser script limited to interaction.

Each build validates local JSON and reference integrity, derives a publishable projection, and renders into a clean `dist` directory. Links are relative to each page. Canonicals use a configured absolute site URL. Python renders the binary résumés from the same projection used for printable HTML and text. GitHub Pages and Cloudflare can serve the same artifact with an appropriate canonical origin.

The generator owns routing, HTML escaping, source projection and asset selection. New public components must have a build and browser test when they change this boundary.
