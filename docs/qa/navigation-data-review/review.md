# Navigation and data interaction review

Reviewed 27 published navigation/data terms, including tabs, accordion, grid/table, pagination, drawer/menu, tree, carousel, sorting/filtering, load more, drag and drop, command palette, infinite scroll, swipe/refresh, mega menu, navigation bar, contents, horizontal scrolling, Kanban, back-to-top and calendar. The static footer was excluded from the interaction audit.

## Scope

254 PC/mobile device-state cases: 156 live-renderer states and 98 explanatory illustrations. Bulk checks use the real public device and state controls in React format. Geometry checks account for ancestor clipping and exclude intended cross-layer overlap; no horizontal document overflow or visible peer-control overlap was flagged. This is not exhaustive testing of all 137 terms or every possible gesture, keyboard and network sequence.

Follow-up natural interactions verify:

- HTML filtering: low/high sorting, request failure preserving both selected sorting and row order, category/owner/sort reset, and hidden empty error region. Repeated at the 360px mobile viewport.
- Load More: failure retains two items; retry reaches four; completion reaches six; cancelling prevents the delayed request from appending items.
- Infinite Scroll: failure retains six; retry appends unique IDs to twelve; final request reaches eighteen.
- Menu: Escape returns to its trigger; Tab closes and moves to the next action.
- Manual tabs: arrows move focus while retaining the old panel; Enter activates the focused panel.
- Drawer: choosing a destination focuses its heading; Escape returns to the opener.
- Drag and Drop: pointer drag and movement buttons reorder rows; reset restores the original order.

The browser provider's locator click did not commit options in the scaled mobile iframe. Keyboard selection and a physical page click calculated from observed frame/option rectangles both worked. Those initial missed clicks are not treated as successful checks or application failures. The saved natural observations contain the confirmed rerun.

## Fix

The plain HTML filtering script never connected its sorting select or full-reset button. Added those handlers, track the last applied sort to roll back a failed request, and reset category/owner/sort together. Empty error feedback is hidden to match the React version and avoid a blank alert/extra spacing.

Two behavior regressions execute the real HTML script. They failed before the fix because the sorting handler was missing, and now verify sorting, failure rollback, reset and error visibility. All 119 tests and the production build pass. No content/database changes were made.
