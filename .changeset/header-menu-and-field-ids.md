---
"@opencosmos/ui": patch
---

`Header`: the full-screen phone menu no longer covers its own close button. While the menu is open the header rises above it, whatever `z-index` its `className` sets.

`TextField` and `SearchBar`: a field without an `id` now gets a stable one from `useId`. It was random on every render, so server-rendered pages logged a hydration error.
