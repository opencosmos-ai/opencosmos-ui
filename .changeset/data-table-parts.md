---
"@opencosmos/ui": minor
---

`DataTable` sorts, pages, and opens its rows. A column with a text `header` and an accessor now sorts when its header is clicked, with `aria-sort`, where the header had been plain text. Turn it off with `enableSorting: false`. A pager with page numbers replaces Previous and Next. `renderDetails` lets a row open. New props: `label`, `pageSize`, `initialSorting`, `getRowId`, `getDetailsName`, `empty`, and `bordered`. Columns take `align`, `hint`, and `className` in `meta`, and `DataTableColumn` is their type.

Its parts work in a plain `Table`: `TableSortHead`, `TableDetailsToggle`, `TableDetailsRow`, and `Pager`.
