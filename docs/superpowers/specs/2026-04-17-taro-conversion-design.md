# Spec: Converting Quantum Dice to Taro (Multi-platform)

## 1. Overview
Convert the existing React/Vite project into a Taro-based project to support both Web (H5) and WeChat Mini Program platforms from a single codebase.

## 2. Architecture Changes
- **Framework**: Keep React (latest supported by Taro, likely v18 or v19 compatibility mode).
- **Core Library**: Use `@tarojs/taro` for cross-platform API access.
- **Component Library**: Use `@tarojs/components` (`View`, `Text`, `Button`, etc.) instead of standard HTML tags.
- **Build System**: Move from Vite to Taro's build system (using `taro build --type weapp` and `taro build --type h5`).

## 3. Data & API
- **Networking**: Replace global `fetch` with `Taro.request`.
- **State Management**: Continue using React's `useState`.
- **Environment Variables**: Use Taro's environment variable system to manage `VITE_AQN_API_KEY` (mapped to Taro equivalent).

## 4. Component Mapping
- `div.app` -> `View.app`
- `h1` -> `Text` (styled as heading)
- `p` -> `Text`
- `button` -> `Button`
- `div.dice-container` -> `View.dice-container`
- `div.dot` -> `View.dot`

## 5. File Structure Adjustments
- `src/app.config.ts`: Global configuration (routes, window style).
- `src/pages/index/index.tsx`: Main page (migrated from `App.tsx`).
- `project.config.json`: WeChat Mini Program project configuration.
- `package.json`: Update dependencies to include `@tarojs/cli`, `@tarojs/taro`, etc.

## 6. CSS Compatibility
- Taro uses `px` by default but can convert to `rpx` for Mini Programs. We will keep standard CSS where possible but ensure it's compatible with Mini Program's styling constraints (e.g., no `*` selector, limited pseudo-classes).

## 7. Implementation Steps
1. Initialize Taro project configuration in the current root.
2. Install Taro dependencies.
3. Migrate `src/api/quantum.ts` to use `Taro.request`.
4. Migrate `src/components/Dice.tsx` to use Taro components.
5. Create `src/pages/index/index.tsx` from `App.tsx`.
6. Configure `src/app.config.ts`.
7. Add WeChat Mini Program configuration files.
8. Verify Web build (`npm run dev:h5`).
9. Verify WeChat build (`npm run dev:weapp`).
