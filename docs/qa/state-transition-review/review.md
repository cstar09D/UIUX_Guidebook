# Input/search and layer state review

Reviewed the 31 published terms in the input/search and layer/help categories through the public catalogue's actual device and state controls. 304 cases comprise 218 live-renderer states and 86 explanatory illustrations. This is a preset transition/layout audit, not exhaustive semantic testing of all 137 terms or every keyboard, IME, drag, file-upload and network sequence. React is the format used for the bulk audit.

No horizontal document overflow was recorded in the live cases. Four raw overlap cases in Time Picker are offscreen candidates clipped by its internally scrolling list (178px client height versus 417px scroll height), not visible control overlap. The screenshot verifies this classification.

Follow-up natural interaction checks cover OTP invalid code followed by correct-code retry, password invalid input followed by valid input, mobile password layout, and HTML combo keyboard selection/exit. Earlier evidence covers search result transitions, toast success/failure/retry/timer, snackbar undo, progress completion/failure and spinner empty/error.

Fixes found during this review:

- Seven unsupported focusin/focusout property assignments in plain HTML examples are now event listeners. This restores leaving combo/select/filter/menu/hotspot controls with keyboard focus, and Snackbar's focus pause. The same Toast issue was fixed in the earlier pass.
- Combo, Accordion and Data Grid surfaces now participate in native content bounds; they no longer unnecessarily shrink an entire 1024px canvas around a small UI.
- Added a behavioral regression for combo focus moving internally versus leaving, and a bounds regression for the three original demo families.

The test suite has 117 passing tests; production build and typecheck pass. No content/database writes were made.
