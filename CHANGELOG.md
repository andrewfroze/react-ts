# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Forbidding `@ts-ignore` in Oxlint

- **Did:** Add the `typescript/ban-ts-comment` rule to `.oxlintrc.json` and forbid `@ts-ignore`.
- **Options considered:** Forbid only `@ts-ignore` or all TypeScript directives; compared the task's specific requirement with the need to keep other directives available.
- **Decision & justification:** Forbid only `@ts-ignore` because the task specifically requires banning it, and the rule should prevent bypassing type checks.
- **Concepts explained:** A lint rule can forbid a specific TypeScript directive without blocking all others.
- **TODO:** Oxlint could not run because Windows blocked its native binding; the JSON and rule setting were checked directly.
