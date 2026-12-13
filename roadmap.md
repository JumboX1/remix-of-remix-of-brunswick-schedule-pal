# Offline-first app

- [x] Remove startup school-data requests; retain saved calendar exceptions.
- [x] Fetch live school data only from Lunch and provide clear offline/cache states.
- [x] Add guarded published-app offline caching without caching live data.
- [x] Test request boundaries, calendar persistence, and offline navigation.

Published cold-launch caching is configured and its generated worker validated; the editor intentionally does not register it.

# Final security review

- [x] Restrict operational logs and privileged calendar synchronization.
- [x] Update vulnerable production dependencies and review security settings.
- [x] Verify public lunch, offline schedule, tests, and final security scan.

Verified 272 tests, public log/sync denial, real lunch caching, and offline calendar navigation. No production dependency advisories or critical/warning backend findings remain. Calendar synchronization was not scheduled on this remixed backend and now fails closed unless a trusted scheduler secret is configured; built-in calendar and Lunch updates continue working. Development-tool audit advisories remain in the platform's Vite 5/Tailwind 3 toolchain; a major toolchain migration is outside this release.

# Final experience polish

- [x] Unify sheet, navigation, empty-state and fallback-page presentation.
- [x] Improve focus handling, touch targets, zoom and reduced-motion support.
- [x] Verify phone and desktop flows in light and dark, then run the full test suite.

Verified all 281 tests, live theme switching, keyboard-contained sheets, persistent schedule edits and notes, lunch keyboard navigation, the fallback page, and layouts down to 320px with no horizontal overflow or sub-40px primary touch targets.