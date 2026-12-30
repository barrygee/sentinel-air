# CLAUDE.md

`sentinel-air` is the standalone Sentinel Air app: the Air section (aircraft) on the shared platform,
`sentinel-platform`, mounted as a git submodule at `sentinel/` and pinned to a tag.

**Status: backend only** (plan step 13). The web app, native install, CI, README and in-app guide are step 14, copied from
`sentinel-space`. Until then the page answers 503, "SPA not built". The plan and the handoff are in the platform repo: `docs/split/PLAN.md` and `docs/split/HANDOFF.md`, newest on its `main`, not in the pinned submodule.

## Rules
- `~/code/Sentinel` is the original app and is **read-only**.
- Never edit files in `sentinel/`: change the platform in its own repo, tag it, then move the pin here.
- Air imports the platform's `backend` and nothing else: no other section, hub, docs or composer. import-linter checks it.
  It reaches the SDR Managers only through the bus (`services/adsb_source.py`).
- A new API route also needs a rule in the platform's `backend/security/guard-policy.json`, or the app won't start.
- Air runs without the SDR section. It tunes a radio only for its ADS-B decoder. Hide anything else that tunes or records
  while `useListening().available` is false.
- Feature branches, Conventional Commits, PRs. No tests until the owner confirms at push time.

## Where things are
| Path | What |
|---|---|
| `section/backend/` | `sentinel_air` and its tests |
| `section/frontend/` | `@sentinel/section-air`. Not built yet: step 14 |
| `sentinel-app.json` | The app's id, title, ports (8110 to 8119), components and decoders |
| `pyproject.toml`, `uv.lock` | One venv for the whole app, at the platform's tested versions |
| `conftest.py`, `app_tests/` | Loads the platform's test fixtures from the submodule; the tests of the app's own files |
| `install.sh` | A copy of the platform's `scripts/install/app-install.sh` |

## Commands
```bash
git submodule update --init          # fetch the platform
uv sync                              # make .venv/
uv run sentinel dev                  # http://127.0.0.1:8110, data in .dev-data/
uv run pytest
uv run ruff check . && uv run ruff format --check .
uv run lint-imports --config pyproject.toml
```

## ADS-B without a dongle
SDR Manager can pretend to have two dongles, so the app runs without touching real ones. Use a port other than 8000,
which an installed Sentinel's SDR Manager has:

```bash
SDR_MANAGER_LOCAL_HARDWARE=fake uv run sentinel dev --with-local-sdrs --sdr-manager-port 8119
```

The decoder is a process of its own. It needs `socat`, and readsb from the platform's build script:

```bash
sentinel/scripts/install/decoders/build-readsb.sh
PATH="$PWD/sentinel/.native/bin:$PATH" uv run sentinel run decoder adsb
```

A pretend dongle can be picked, claimed and tuned, but sends no signal: something else must serve `rtl_tcp` on its port.
The request guard lets only a browser change the source or claim it; `curl` gets a 404.

## Moving the platform pin
Check out the new tag in `sentinel/`, refresh `constraint-dependencies` in `pyproject.toml` (its comment gives the
command), match the `decoders` group to the platform's, and run `uv lock`. Then run the checks above.
