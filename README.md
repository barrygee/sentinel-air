# Sentinel Air

See the aircraft around you on a live map, off grid. Sentinel Air listens to the ADS-B signals aircraft send, using your own radio, and shows where each one is, how high and how fast. It can alert you to the aircraft you choose, to any that pass overhead, and to emergency codes.

It reads no aircraft feeds from the internet, which it uses only when you ask it to download map areas. It needs an RTL-SDR dongle, and an aerial that hears 1090 MHz.

Sentinel Air is one section of [Sentinel](https://github.com/barrygee/Sentinel) as an app of its own, built on [sentinel-platform](https://github.com/barrygee/sentinel-platform).

## Install

You need Git, and one of:

- **Linux:** Debian, Ubuntu or Raspberry Pi OS 64-bit, on x86_64 or arm64.
- **Mac:** Apple Silicon, with [Homebrew](https://brew.sh).

Run these as yourself, not with `sudo`. `install.sh` asks for your password when a step needs it:

```bash
sudo mkdir -p /opt/sentinel-air && sudo chown "$USER" /opt/sentinel-air
git clone https://github.com/barrygee/sentinel-air.git /opt/sentinel-air
cd /opt/sentinel-air
./install.sh
```

Open **http://localhost:8110**. From another device, use this computer's address instead, such as `http://192.168.1.20:8110`.

The first install takes longest, as it builds the ADS-B decoder (readsb) and the dongle driver. Both stay in this folder. Sentinel Air then starts by itself when the computer starts (Linux) or when you log in (Mac). `./install.sh --help` lists the options, and [Installing Sentinel](https://github.com/barrygee/sentinel-platform/blob/main/docs/native-install.md) explains them.

## First settings

Open **Settings**, the gear at the bottom right:

1. **App Settings › NAME & LOCATION:** set your latitude and longitude, then **APPLY CHANGES**.
2. **App Settings › MAP › Offline Maps:** draw an area, or press **WHOLE WORLD**.
3. **SDR › DEVICES:** set up your dongle ([below](#your-dongle)).
4. **AIR › DATA SOURCES › ADS-B SDR:** choose the dongle, then **APPLY CHANGES**.

The [Getting started guide](docs/getting-started.md) goes through this step by step, up to your first aircraft alert. It is also inside the app, at `/getting-started/`.

## Your dongle

SDR Manager looks after the dongles. **One runs on each computer**, on port 8000, started by the first Sentinel app installed that uses a radio.

- **Sentinel Air runs it:** the dongle is under **SDR › DEVICES › This machine**. Set a password under **App Settings › ACCESS › SDR Manager Password**, then name the dongle with its pencil.
- **Another Sentinel app already runs it:** set the dongle up there. In Sentinel Air, press **+ ADD A NEW SENTINEL HOST** and give `127.0.0.1`, port 8000 and that app's SDR Manager password. Then compare the certificate fingerprint with the one in that app, under **App Settings › ACCESS › Secure Connection**, and press **TRUST AND ADD**. If you later uninstall that app, run `./install.sh` here again, and Sentinel Air takes the dongles over.
- **The dongle is on another computer:** add that computer the same way, by its address.

**A dongle serves one app at a time.** Sentinel Air holds its dongle at 1090 MHz while the map is open, and shows a message if something else has it. To use aircraft and another radio feature together, use two dongles.

## Everyday use

On Linux, put `sudo` before the commands marked *. On a Mac, none need it.

| To | Run |
|---|---|
| Start, stop or restart * | `sentinel-air start`, `sentinel-air stop`, `sentinel-air restart` |
| See whether it is running | `sentinel-air status` |
| Find out what is wrong | `sentinel-air doctor` |
| Read the log | `sentinel-air logs` |
| Change a setting in `sentinel.env` * | `sentinel-air config edit`, then `sentinel-air restart` |
| Update | `sentinel-air update` |

An update keeps your data. Reload the page in your browser afterwards.

**Backup:** your data is in `data/` and `sentinel.env`, in the install folder. Stop the app before you copy them.

**HTTPS:** the page is also on `https://localhost:8112`. Each device must trust its certificate once: follow [HTTPS](https://github.com/barrygee/sentinel-platform/blob/main/docs/https.md), using port 8112 where it says 8444, 8110 where it says 8080, and `sentinel-air` for `sentinel`.

**Beside other Sentinel apps:** Sentinel Air has its own command, services, data and ports (8110 to 8119), so it can run on the same computer as Sentinel or its other apps.

## Uninstall

This deletes your data and settings too. Add `--keep-data` to keep them.

```bash
sentinel-air uninstall             # on Linux: sudo sentinel-air uninstall
sudo rm /usr/local/bin/sentinel-air
```

Then delete `/opt/sentinel-air`, unless you kept your data, which is in it. On Linux the `sentinel` account stays, as other Sentinel apps may use it.

## Development

You need [uv](https://docs.astral.sh/uv/) and Node 24 or 25. Work in a separate clone from the installed one. If the app is installed on the same computer, stop it first, as both use port 8110.

```bash
git clone --recurse-submodules https://github.com/barrygee/sentinel-air.git
cd sentinel-air
uv sync
npm ci
```

| Task | Command |
|---|---|
| Run it | `uv run sentinel dev`, then open http://127.0.0.1:8110 |
| Hot reload for the web app | `npm run dev` as well, then open http://localhost:5173 |
| Build the web app | `npm run build`, then commit `spa-dist/` |
| Backend tests and checks | `uv run pytest`, `uv run ruff check .`, `uv run ruff format --check .`, `uv run lint-imports --config pyproject.toml` |
| Web tests and checks | `npm run lint`, `npm run typecheck`, `npm run test:coverage` |
| Browser and accessibility tests | `npx playwright install chromium` once, then `npm run test:e2e`, which tests the last build |

- **Deployment build:** none beyond `npm run build`. `./install.sh` serves the committed `spa-dist/`, so installing needs no Node.
- **Database:** SQLite. The app creates and updates its tables when it starts, so there is no migration step.
- **Docker:** not used. The app runs directly on the machine, under systemd or launchd.

The Air section is in `section/`. The shared platform is the `sentinel/` submodule: change it in [its own repo](https://github.com/barrygee/sentinel-platform). [CLAUDE.md](CLAUDE.md) has the project's rules and how to move to a newer platform.

## Licence and disclaimer

Open source under the [Apache License 2.0](LICENSE). Copyright 2026 Barry Gee and the Sentinel contributors. Keep the [NOTICE](NOTICE) file with any copy you share; it also lists the third-party software and data.

Provided "as is", without warranty of any kind. Positions may be delayed, inaccurate or incomplete: **do not use Sentinel Air for navigation, collision avoidance or any safety-of-life purpose.**
