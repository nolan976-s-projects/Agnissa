# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Agnissa: an app for at-home services for individuals ("Services à particulier à domicile"), targeting iOS, Android and web.

The Expo app lives in the `agnissa/` subdirectory, not at the repo root. Run every npm/npx command from there. `agnissa/AGENTS.md` (imported by `agnissa/CLAUDE.md`) holds the Expo rules: read it before writing Expo, EAS or React Native code, in particular its requirement to check the versioned Expo docs rather than rely on memory.

The code is still the `create-expo-app` starter: the Home and Explore screens are demo content, and there is no backend, data layer or auth yet.

## Commands

From `agnissa/`:

```bash
npm install
npx expo start              # dev server; or npm run android / ios / web
npx tsc --noEmit            # typecheck
npx expo lint               # lint
npx expo install <package>  # add a dependency (not npm install <package>)
```

- ESLint is not set up yet (no config or dependency); `expo lint` is also what sets it up.
- No test runner is configured.
- `npm run reset-project` moves or deletes all of `src/` and `scripts/`, plus the demo images. Don't run it unless asked.

## Architecture

- **Routing**: `src/app/` contains only Expo Router screens and layouts. `_layout.tsx` sets the navigation theme, then renders the splash overlay and `AppTabs`, which is the actual navigator.
- **Platform splits**: Metro picks `*.web.ts(x)` on web and the unsuffixed file on native. Keep the exports of both variants in sync.
- **Tabs are declared twice**: `components/app-tabs.tsx` uses `NativeTabs` (trigger `name` is the route file name, PNG icons), while `components/app-tabs.web.tsx` uses the headless `expo-router/ui` tabs (explicit `href`). Adding a tab means a new file in `src/app/` plus an edit to both.
- **Theming**: `constants/theme.ts` is the single source for `Colors` (light/dark), `Fonts`, `Spacing`, `BottomTabInset` and `MaxContentWidth`. Components read colors through `useTheme()`, or use `ThemedText` (`type`, `themeColor`) and `ThemedView` (`type` is a color key). A new color must be added to both `light` and `dark` to be part of `ThemeColor`. Web font families come from CSS variables in `global.css`.
- **Color scheme**: prefer `@/hooks/use-color-scheme` over React Native's `useColorScheme`; its web variant returns `light` during hydration to match the server render (`web.output` is `server` in `app.json`).
- **Tab bar overlap**: the tab bar overlays content, so screens add `BottomTabInset` to their bottom padding (it is 0 on web).
- **Imports**: `@/*` maps to `src/*`, and `@/assets/*` to `assets/*`.
- **Enabled experiments** (`app.json`): typed routes and React Compiler.

## Skills & Outils installés
- Pour toute interface, animation ou composant UI, respecte les skills de design dans `.claude/skills/` (style Apple / mobile soigné).
- Utilise `ponytail` pour limiter la consommation de tokens.
- Utilise `agent-device` pour tester l'application et détecter les bugs côté utilisateur.