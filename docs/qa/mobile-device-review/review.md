# Mobile review

Checked all 137 published examples in React live mode at a 360px iframe width. Inspected default-state interactive element rectangles for overlap, screen bounds and document horizontal overflow. Every frame reported 360px; none produced document horizontal overflow.

Four raw geometric findings were reviewed against their clipping/layer structure:
- Infinite Scroll: a row below the internal scroll viewport geometrically intersects the external load button, but is clipped by the scroll container.
- Swipe Actions: rear delete buttons intentionally sit underneath the swipe foreground.
- Scroll Snap: later cards are intentionally outside the visible horizontal scroll viewport.
- Sticky Bottom Bar: document content scrolls behind the sticky action bar; it is not an accidental row layout collision.

Skeleton controls were corrected with a two-column mobile field grid and a separate full-width reload button. The phone shell is shared by live and observation views. Opening the Modal example and Skeleton HTML rendering were checked separately.

This audit covers default layouts and the targeted interactions, not every possible state permutation of all examples.
