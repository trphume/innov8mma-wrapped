# INNOV8 Wrapped

A year in review for members of the INNOV8 MMA gym. You import your own training history and play through it one Round at a time. Each Round adds something to your Fighter, and at the end you have a card to keep or share.

**This is unofficial.** It is a personal project. The gym did not make it and is not responsible for it.

It is still being built. For now there is only an empty page.

## Start it

You need a Mac or Linux, and [mise](https://mise.jdx.dev/getting-started.html), which installs everything else except Docker. Only the checks need that. Install it, turn it on in your shell as its guide says, and open a new terminal.

Then, in this folder:

```sh
mise run setup   # installs the right Node, pnpm, packages, commit checks and test browsers
pnpm dev         # opens the page in your browser
```

The page is at `http://localhost:4321/p/innov8mma-wrapped/`. There is nothing at the root, because the finished app will not live at one either.

You only need the setup command again when the versions change.

Every drawing is at `http://localhost:4321/p/innov8mma-wrapped/gallery/`, for each invented member and at a fixed moment.

The page at `http://localhost:4321/p/innov8mma-wrapped/trial/` is for trying things out on real phones, before they are built for good. It reads a member's file, draws one picture from it, shares and saves that picture, and shows what the browser can do.

## Check it

```sh
pnpm check       # runs every check, and fails if one of them fails
```

The check of the drawings needs [Docker](https://docs.docker.com/get-started/get-docker/), and it has to be running. The first time, it downloads a container of about 1 GB. That one is for ARM processors, as in a Mac. On any other, Docker can only run it with QEMU.

| One check alone        | Looks at                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `pnpm check:format`    | Formatting. `pnpm exec prettier --write .` repairs it                                      |
| `pnpm check:lint`      | Likely mistakes                                                                            |
| `pnpm check:types`     | Types                                                                                      |
| `pnpm check:unused`    | Files, exports and packages that nothing uses                                              |
| `pnpm check:private`   | Keys, email addresses, private folders and real member exports                             |
| `pnpm check:workflows` | Unsafe settings in the GitHub workflows                                                    |
| `pnpm check:rules`     | The rules, from a member's file to their result, and whether 95% of their lines are tested |
| `pnpm check:commit`    | What happens at a commit, by making real ones in a copy of the project                     |
| `pnpm check:browser`   | The built page: size, simulated iPhone, Android and desktop, drawings and saved picture    |

GitHub runs the same checks on every pull request, and looks at its title. If one is red, it cannot be merged. The size limits are in `.size-limit.ts`.

GitHub also puts the build of each pull request online and writes the link on the pull request, so that it can be tried on a phone. That build has the gallery and the trial page too. This works for branches of this repository, not for copies of it or for Dependabot. This check is called Preview, and a red one does not stop a merge. Closing the pull request takes the preview down.

A commit formats and lints the files it changes, and is refused if `check:private` finds something.

## Change a drawing

Every drawing has an approved picture in `e2e/approved`. So does the picture that the trial page saves, once for Chromium and once for WebKit, the engine of Safari. The check fails if one pixel is different. To look at a change, open the picture that the failed check names: it has the approved drawing, the new one and the difference in red. If the change is meant:

```sh
pnpm approve:drawings   # makes new approved pictures
```

Nothing else makes them. Commit them together with the change. The comment with the link to the preview shows every drawing that is new, gone or not the same as on the main branch. Merging it approves them. An update from Dependabot has no preview, so there they are in the files of the run.

Each computer draws a little differently. So the pictures are always drawn by the browsers in Playwright's container for ARM processors, on a Mac and on GitHub. On GitHub, E2E uses that container for all its tests. To do the same here: `CONTAINER=true pnpm exec playwright test`. A new version of Playwright brings a new browser, which can change every picture a little.

A new drawing gets a line in `src/gallery/drawings.ts` and one in `e2e/drawings.spec.ts`.

## Release it

Merging a pull request is the whole release. GitHub runs the checks again, uploads the build and tests it at an address of its own. If it works, visitors get it at <https://phume.mtsrk.com/p/innov8mma-wrapped/>, where it is tested once more. If that last test fails, the version before comes back by itself. Whoever merged gets an email from GitHub about every release that fails, if their notification settings allow it.

Both times it is the same smoke test, `e2e/open.spec.ts`, in a simulated Android phone. It checks that:

- the page opens and the app starts
- the page is from the commit that was just released
- the gallery and the trial page are not there
- links still work with text added by another app, such as `?fbclid=abc`, and without the last slash
- the page and everything it loads are sent with the headers in `public/_headers`, which also hide the app from search engines

The last point fails if Cloudflare's Web Analytics is turned on for the domain, because it adds a script of its own to every page. The app should not have one, so leave it off.

To run the smoke test by hand, with the commit that is online:

```sh
SITE_URL=https://phume.mtsrk.com/p/innov8mma-wrapped/ RELEASE=the-whole-commit pnpm exec playwright test open
```

A release has no number. Its name is its commit. The build writes it into the page as `<meta name="release">`, which visitors do not see, and Cloudflare has it as the tag of the version. An older version can also be brought back by hand, under Deployments of the Worker `innov8mma-wrapped`.

## What is in here

| Folder         | Holds                                                                                |
| -------------- | ------------------------------------------------------------------------------------ |
| `src/drawings` | The drawings, and the one list of their colours                                      |
| `src/gallery`  | The pages that show every drawing. They are not in the live site                     |
| `src/trial`    | The page for trying things out on real phones. It is not in the live site            |
| `src/pages`    | The plain pages, built with Astro                                                    |
| `src/app`      | The React app, which runs only in the browser                                        |
| `src/rules`    | The rules that turn a member's file into their result                                |
| `public`       | The headers that Cloudflare sends with every page and file                           |
| `e2e`          | The tests that open the built page in a browser, and the approved pictures           |
| `data`         | The gym's 2026 timetable, and invented members to test with. Nobody in there is real |
| `tools`        | The script that builds the invented members' files, and the guard on every commit    |
| `docs`         | Notes on where the timetable came from                                               |
| `.github`      | The checks, previews and releases, and the weekly package updates                    |

The words this project uses are explained in [CONTEXT.md](CONTEXT.md).
