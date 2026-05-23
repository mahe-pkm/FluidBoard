# 📜 Changelog

All notable changes and upgrades to the FluidBoard project are documented in this file.

## [0.1] - 2026-05-23

### Added
- **Premium Vector Logo**: Redesigned the stacked corporate logo PNG with a hand-crafted horizontal SVG vector lockup. It includes dynamic theme coloring, smooth gradients, and subtle hover micro-animations.
- **Docker Integration**: Added a Dockerfile, docker-compose.yml, and .dockerignore to containerize the server and client assets on port `7777`, ready for one-click deployment in Docker Desktop.
- **Board Tab Scroll Pagination**: Implemented low-opacity paging buttons (Chevrons) inside the header to scroll the tabbed board list smoothly. Visibilities are updated dynamically using a `MutationObserver`.
- **Canvas Options Responsive Collapse**: Added a `@media (max-width: 1860px)` breakpoint that collapses secondary canvas utilities (theme, background picker, clear, help, export) into a single "More Options" toggle, dramatically narrowing the bottom-right panel to prevent overlaps on standard laptop screens.
- **Toolbar Stacking Layout**: Implemented a `@media (max-width: 1400px)` query that repositioned the centered toolbar to `bottom: 86px`, stacking it vertically above the bottom-left/right controls.
- **Favicon Asset Suite**: Generated a custom high-DPI `favicon.svg` vector icon and Pillow-rendered PNG/ICO fallback files. Linked the icon in the index head and Docker files to resolve the 404 console error on startup.

### Fixed
- **Board Switch Click Bug**: Resolved a condition where clicking directly on the input title text of a board tab failed to select and switch active boards.
- **Toolbar Overlapping**: Solved the visual overlap between the main floating toolbar and the zoom panel across common screen resolutions (`1200px` to `1860px`).
- **Tool Reset Annoyance**: Disabled the automatic resetting to the Select tool after a drawing action. Freehand tools (pencil, calligraphy, highlighter), connectors, and shapes now stay continuously active for uninterrupted drawing.

---
*Designed and Developed By Mahendran D*
