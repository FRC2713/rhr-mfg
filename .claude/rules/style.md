---
# Scoped to Next.js + TypeScript files
paths:
  - "app/**"
  - "components/**"
  - "hooks/**"
  - "lib/**"
  - "*.ts*"
  - "*.tsx"
---

## 🛠️ Stack & Standards

- **Framework**: Next.js **App Router** (latest stable)
- **Language**: **TypeScript** (^5.0+), strict mode, no `any`—prefer `unknown` or generics
- **Styling**: **Tailwind CSS** utilities + **shadcn/ui** components
- **Data**: **React Query** (TanStack) for queries/mutations
- **Testing**: **Jest** + **React Testing Library** (RTL)
- **Lint/Format**: **ESLint** (`@typescript-eslint`), **Prettier**
- **Package Mgr**: **npm**

## 🧱 Coding Rules

1. **Components**: Client-only with `'use client'`, destructure props, Tailwind classes, shadcn primitives first
2. **Hooks**: Custom hooks in `/hooks/`, full types, React Query patterns (query keys like `['user', id]`)
3. **API Routes**: Server Actions or `/api/` handlers, Zod validation, error boundaries
4. **Types**: Annotate returns, infer where safe, group imports (React > Next > libs > local), avoid casting, avoid non-null assertion
5. **Style**: Arrow funcs, no console.logs in prod, co-locate tests
6. **Security**: Validate inputs, HTTPS cookies, middleware guards
