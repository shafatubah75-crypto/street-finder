# Fix Plan for food-app (index.tsx duplication)

## Goal
Fix the corrupted `app/index.tsx` which contains duplicated top-level declarations
(two `export default function App()`, two `TOWN_CATEGORIES`, etc.) so the Expo app compiles again.

## Step Tracking

- [x] Investigate repo & related files
- [x] Get user approval on the plan
- [x] Rewrite `app/index.tsx` as a single clean file
- [x] Run `tsc --noEmit` to verify no type errors
- [x] Run `expo lint` to verify no lint errors
