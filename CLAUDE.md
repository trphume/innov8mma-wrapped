# INNOV8 Wrapped

An unofficial year in review for members of a gym. A member's CSV goes in and seven Rounds come out, or four in the Rookie version, all in their own browser. This repository is public.

[README.md](README.md) has the commands, what each check looks at, and the folders. [CONTEXT.md](CONTEXT.md) is the glossary: use its words in code, tests and screens, and none of the words it says to avoid.

## Commands

- `mise run setup` once in every new checkout, then `pnpm check` before every commit.
- One rules test: `pnpm exec vitest run src -t "wrong file"`.
- One browser test: `pnpm build`, then `pnpm exec playwright test -g "the page opens"`. It tests what is in `dist/`, so build again after a change.
- One drawing: `GALLERY=true pnpm build`, then `pnpm exec playwright test --config playwright.drawings.config.ts -g "unfinished-fighter looks"`. It needs Docker.
- `pnpm dev` goes to the background when an agent starts it, and prints an address that is a 404. The page is at `http://localhost:4321/p/innov8mma-wrapped/`. Stop it with `pnpm exec astro dev stop`.

## Tests

There are two places to test, and no others for the app:

1. **The rules**, in `src/rules`. CSV text, the timetable and a date go in, and the result is checked.
2. **The app in a browser**, in `e2e`. The built site is opened and used from outside.

Drawings, state, words and tracking are covered through the second. Each drawing is compared with its approved picture in `e2e/approved`. Only run `pnpm approve:drawings` when a drawing was meant to change, and look at the new pictures before you commit them. The owner approves them by merging. A test that breaks when only the inside changed is wrong. Test with the invented members in `data/personas`, never with a real export.

## Packages

Adding a package needs the owner's approval, also for a development tool or a one-off command. Ask first: say what it does and what it would replace.

- Run what is installed with `pnpm exec`, never with `npx` or a global install. Those skip the rule that a version must be seven days old.
- TypeScript stays on 6, because Astro's checker does not accept 7 yet.
- Astro 7 is newer than what you know. Look it up with the `astro-docs` MCP server.

## Changes

- One change becomes one short branch and one pull request. Push with the branch's name written out: `git push -u origin name-of-the-branch`.
- The pull request's title becomes the history, so name what was added or changed, in plain technical words: `feat: add release job with rollback + smoke test`. Older titles describe the effect instead. Do not copy them.
- Only the owner merges, changes the main branch, forces a push or skips the checks on a commit.
