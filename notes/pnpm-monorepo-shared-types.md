# pnpm Monorepo 共享型別與值（React ESM + NestJS CJS）

> 原文：[Sharing Types and Values Across Frontend and Backend Using a PNPM Monorepo](https://dev.to/lico/step-by-step-guide-sharing-types-and-values-between-react-esm-and-nestjs-cjs-in-a-pnpm-monorepo-2o2j)

## 核心問題

NestJS 使用 `commonjs`，Vite/React 使用 ESM，兩者模組系統不同，無法直接共享原始 TypeScript 原始碼（後端會報 `Cannot find module`）。

**解法**：建立 `shared` 套件，用 `tsup` 同時編譯出 CJS（`.js`）與 ESM（`.mjs`），再透過 `package.json` 的 `exports` 欄位讓兩端自動選用正確格式。

---

## 專案結構

```
root/
├── pnpm-workspace.yaml
├── frontend/   (Vite + React, ESM)
├── backend/    (NestJS, CJS)
└── shared/     (共享型別與常數)
```

### pnpm-workspace.yaml

```yaml
packages:
  - 'frontend'
  - 'backend'
  - 'shared'
```

---

## 1. 建立 shared 套件

### 原始碼

```ts
// shared/src/types/languages.ts
export type Language = "javascript" | "go" | "c";
```

```ts
// shared/src/const/languages.ts
import type { Language } from "../types/languages";

export const defaultLanguages: Language[] = ["javascript"];
export const languages: Language[] = ["javascript", "go", "c"];
```

```ts
// shared/src/index.ts（統一出口）
export * from './const/languages';
export * from './types/languages';
```

### 安裝 tsup 並設定

```bash
pnpm add --filter shared -D tsup typescript
```

```ts
// shared/tsup.config.ts
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/const/languages.ts', 'src/types/languages.ts'],
  format: ['esm', 'cjs'],
  outDir: 'dist',
  dts: true,
  clean: true,
});
```

### shared/package.json 關鍵欄位

```json
{
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./const/languages": {
      "import": "./dist/const/languages.mjs",
      "require": "./dist/const/languages.js"
    },
    "./types/languages": {
      "import": "./dist/types/languages.mjs",
      "require": "./dist/types/languages.js"
    }
  },
  "scripts": {
    "build": "tsup",
    "build:watch": "nodemon --watch src --ext ts --exec 'pnpm run build'"
  }
}
```

> `exports` 欄位讓 Node（CJS）走 `.js`，Vite（ESM）走 `.mjs`，各取所需。

---

## 2. 將 shared 加入前後端

```bash
pnpm add --filter backend --workspace shared
pnpm add --filter frontend --workspace shared
```

---

## 3. 後端使用（NestJS）

```ts
// backend/src/app.service.ts
import { languages } from 'shared';

getLanguages() {
  return languages;
}
```

```ts
// backend/src/app.controller.ts
import { Language } from 'shared';

@Get('languages')
getLanguages(): Language[] {
  return this.appService.getLanguages();
}
```

---

## 4. 前端使用（React）

```tsx
// frontend/src/App.tsx
import { defaultLanguages } from 'shared';

const [languages, setLanguages] = useState(defaultLanguages);
```

---

## 5. 建置與啟動流程

```bash
# 1. 先編譯 shared
pnpm run --filter shared build

# 2. 啟動後端
pnpm run --filter backend start:dev

# 3. 啟動前端
pnpm run --filter frontend dev
```

---

## 常見踩坑

| 問題 | 原因 | 解法 |
|------|------|------|
| 後端 `Cannot find module 'shared/src/...'` | 直接引用 TS 原始碼，Node 無法解析 | 先 build shared，改從 `'shared'` 引入 |
| 前端 build 報 `verbatimModuleSyntax` 錯誤 | 型別 import 未用 `import type` | 改為 `import type { Language }` |
| 後端拿到錯誤模組格式 | `exports` 欄位未設定 | 在 `package.json` 加上 `exports` 並區分 import/require |
