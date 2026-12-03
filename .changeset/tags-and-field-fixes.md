---
"@opencosmos/ui": minor
---

`Badge`: `shape="tag"` is square and in the code font, and `color` takes one of seven tag colors that name a kind of thing and never mean good or bad. `caution` and `serious` are new variants, the middle of a four-level scale: info, caution, serious, error. And `mono` sets the code font on a pill.

`Select`: the list opens to the height of its options instead of one row, and scrolls past 24rem or the room on the screen. `SelectTrigger`'s `label` now names the menu.

`Input` and `SelectTrigger`: the focus ring shows. Inline styles had hidden it.

`ThemeProvider` no longer sets `--font-mono` from itself, which made it invalid and erased the app's own. `font-mono` has a fallback for apps that don't set one.
