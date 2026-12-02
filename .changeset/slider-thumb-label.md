---
"@opencosmos/ui": patch
---

`Slider`: `aria-label`, `aria-labelledby`, `aria-describedby`, and `aria-valuetext` now go to the thumb, the element with `role="slider"` that takes the focus. They had gone to the element around it, where screen readers don't read them, so every slider was unnamed.
