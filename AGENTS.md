# AGENTS

## Repo Reality Check
- This is a Bun-first, single-package CLI repo (not a monorepo).
- Runtime entrypoint is `index.ts` (`package.json` -> `module`).
- Current implementation is minimal (`index.ts` prints `Hello via Bun!`); `README.md` describes target behavior that is not implemented yet.

## Verified Commands
- Install deps: `bun install`
- Run the app locally: `bun index.ts`
- Type-check with project settings: `bunx tsc` (tsconfig already has `noEmit: true`)
- Run tests (when tests exist): `bun test`

## Workflow Constraints For Agents
- Prefer Bun commands over npm/yarn/pnpm (see `bun-instructions.md`).
- Do not assume lint/format/CI commands exist: there are currently no scripts in `package.json` and no `.github/workflows/` config.
- Keep changes in ESM/TypeScript style compatible with `tsconfig.json` (`moduleResolution: bundler`, `verbatimModuleSyntax: true`, strict mode enabled).
