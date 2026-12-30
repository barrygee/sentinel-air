# CLAUDE.md

`sentinel-air` is the standalone Sentinel Air app: the Air section (aircraft) on the shared platform,
`sentinel-platform`, mounted as a git submodule at `sentinel/` and pinned to a tag.

**Status: complete as an app of its own**: the backend, the web app and the native install. The other sections are still being split out of
Sentinel. The plan and the handoff are in the platform repo: `docs/split/PLAN.md` and `docs/split/HANDOFF.md`, newest on its `main`, not in the pinned submodule.

## Rules
- `~/code/Sentinel` is the original app and is **read-only**.
- Never edit files in `sentinel/`: change the platform in its own repo, tag it, then move the pin here.
- Air imports the platform's `backend` and nothing else: no other section, hub, docs or composer. import-linter checks it.
  It reaches the SDR Managers only through the bus (`services/adsb_source.py`).
- A new API route also needs a rule in the platform's `backend/security/guard-policy.json`, or the app won't start.
- Air runs without the SDR section. It tunes a radio only for its ADS-B decoder. Hide anything else that tunes or records
  while `useListening().available` is false.
- `spa-dist/` is committed, because an install serves it: run `npm run build` and commit the result with every web change.
- Feature branches, Conventional Commits, PRs. No tests until the owner confirms at push time.

## Where things are
| Path | What |
|---|---|
| `section/backend/` | `sentinel_air` and its tests |
| `section/frontend/` | `@sentinel/section-air` |
| `e2e/` | Browser and accessibility specs, with a stubbed API (`support/airApp.ts`, on the platform's stubs) |
| `spa-dist/` | The built web app |
| `package.json`, `package-lock.json` | The npm workspace: Air's package and the platform's. Run `npm` from here |
| `sentinel-app.json` | The app's id, title, ports (8110 to 8119), components and decoders |
| `pyproject.toml`, `uv.lock` | One venv for the whole app, at the platform's tested versions |
| `conftest.py`, `app_tests/` | Loads the platform's test fixtures from the submodule; the tests of the app's own files |
| `install.sh` | A copy of the platform's `scripts/install/app-install.sh` |
| `docs/getting-started.md` | The guide the app shows at `/getting-started/`. Links must be full `https://` addresses |
| `README.md` | For users: install, first settings, the dongle, everyday commands. Update it when any of them change |

## Commands
```bash
git submodule update --init          # fetch the platform
uv sync                              # make .venv/
uv run sentinel dev                  # http://127.0.0.1:8110, data in .dev-data/
uv run pytest
uv run ruff check . && uv run ruff format --check .
uv run lint-imports --config pyproject.toml

npm ci                               # Node 24 or 25
npm run dev                          # hot reload on :5173; needs `sentinel dev` running
npm run build                        # writes spa-dist/
npm run lint && npm run typecheck
npm run test:coverage                # held at 100%
npm run test:e2e                     # tests spa-dist/, so build first
```

## ADS-B without a dongle
SDR Manager can pretend to have two dongles, so the app runs without touching real ones. Use a port other than 8000,
which an installed Sentinel's SDR Manager has, and an internal range other than 14000, where real dongles' `rtl_tcp` listens:

```bash
SDR_MANAGER_LOCAL_HARDWARE=fake SDR_MANAGER_LOCAL_INTERNAL_PORT_BASE=15000 uv run sentinel dev --with-local-sdrs --sdr-manager-port 8119
```

The decoder is a process of its own. It needs `socat`, and readsb from the platform's build script:

```bash
sentinel/scripts/install/decoders/build-readsb.sh
PATH="$PWD/sentinel/.native/bin:$PATH" uv run sentinel run decoder adsb
```

A pretend dongle can be picked, claimed and tuned, but sends no signal: something else must serve `rtl_tcp` on its port.
The request guard lets only a browser change the source or claim it; `curl` gets a 404.

`sentinel dev` doesn't forward `/api/sdr-manager/local/*`, so the dongles can't be set up in its Settings. For that, run
`uv run sentinel run app` and `uv run sentinel run sdr-manager-local` instead, with the same variables plus
`SDR_MANAGER_LOCAL_HTTP_PORT=8119`. To see aircraft with no signal, point `ADSB_OFFGRID_URL` at any server of a readsb `aircraft.json`.
An ADS-B SDR must still be chosen, or the "No SDR configured" card covers the map.

## Moving the platform pin
Check out the new tag in `sentinel/`, refresh `constraint-dependencies` in `pyproject.toml` (its comment gives the
command), match the `decoders` group to the platform's, and run `uv lock`. For npm, copy any change to the platform's `overrides` into `package.json` (npm reads them only
from the root) and run `npm install`. Then run `npm run build` and the checks above.

`npm install` on a Mac drops `@emnapi/core` and `@emnapi/runtime` from `package-lock.json`, which Linux needs. Copy both
entries back from `sentinel/package-lock.json`.
