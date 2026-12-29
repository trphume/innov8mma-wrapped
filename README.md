# INNOV8 Wrapped

A year in review for members of the INNOV8 MMA gym. You import your own training history and play through it one Round at a time. Each Round adds something to your Fighter, and at the end you have a card to keep or share.

**This is unofficial.** It is a personal project. The gym did not make it and is not responsible for it.

It is still being built. For now there is only an empty page.

## Start it

You need a Mac or Linux, and [mise](https://mise.jdx.dev/getting-started.html), which installs everything else. Install it, turn it on in your shell as its guide says, and open a new terminal.

Then, in this folder:

```sh
mise run setup   # installs the right Node, pnpm and packages
pnpm dev         # opens the page in your browser
```

The page is at `http://localhost:4321/p/innov8mma-wrapped/`. There is nothing at the root, because the finished app will not live at one either.

You only need the setup command again when the versions change.

## What is in here

| Folder | Holds |
|---|---|
| `src/pages` | The plain pages, built with Astro |
| `src/app` | The React app, which runs only in the browser |
| `data` | The gym's 2026 timetable, and invented members to test with. Nobody in there is real |
| `tools` | The script that builds the invented members' files |
| `docs` | Notes on where the timetable came from |

The words this project uses are explained in [CONTEXT.md](CONTEXT.md).
