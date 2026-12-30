# Getting started: Sentinel Air

Sentinel Air shows the aircraft around you on a live map, heard by your own radio. This guide takes you from a fresh install to your first aircraft alert. Do each step in order, and check you see what it says before going on.

You need:

- Sentinel Air installed and running. [How to install it](https://github.com/barrygee/sentinel-air#install).
- An RTL-SDR dongle, plugged in, with an aerial that hears 1090 MHz.
- An internet connection for step 3, to download maps. After that it works without one.

## 1. Open Sentinel Air

Open **http://localhost:8110** in your browser. From a phone or another computer, use this computer's IP address instead, such as `http://192.168.1.20:8110`.

**You should see:** the Sentinel Air page, with a card saying **No map tiles downloaded**.

## 2. Set your location

1. Open **Settings**: the gear at the bottom right.
2. Go to **App Settings** and open **NAME & LOCATION**.
3. Under **Location**, type your latitude and longitude. To find them, right-click your home in Google Maps: the first line of the menu is the latitude, then the longitude.
4. Click **APPLY CHANGES**.

**You should see:** your latitude and longitude still there after you reload the page. The map opens on this place.

## 3. Download a map

1. In **Settings**, go to **App Settings**, open **MAP** and find **Offline Maps**.
2. Press **DRAW AREA** and draw on the map, or press **WHOLE WORLD**. The whole world needs up to 2.6 GB; a smaller area is quicker.
3. Press **DOWNLOAD**.

**You should see:** the download finish. When you close Settings, the card now says **No SDR configured**.

## 4. Set up your dongle

SDR Manager looks after the dongles. One runs on each computer, shared by all its Sentinel apps. In **Settings**, go to **SDR** and open **DEVICES**.

**If This machine is listed**, Sentinel Air runs SDR Manager:

1. Go to **App Settings**, open **ACCESS** and find **SDR Manager Password**. Type a password of 8 characters or more twice, then click **SAVE PASSWORD**.
2. Go back to **SDR**, open **DEVICES**, and click the pencil beside your dongle.
3. Type a **NAME**, such as `ADS-B`. Leave **OUTPUT PORT** as it is, and click **APPLY CHANGES**.

**If This machine is not listed**, another Sentinel app on this computer runs SDR Manager. Set the dongle up in that app, as above, then add it here:

1. Click **+ ADD A NEW SENTINEL HOST**.
2. Type `127.0.0.1` as the **IP address**, a **Label**, and the **SDR Manager password** you set in the other app. Leave **Port** at 8000.
3. Click **ADD**. A certificate fingerprint appears.
4. In the other app, go to **App Settings**, open **ACCESS** and find **Secure Connection**. If the fingerprint there is the same, click **TRUST AND ADD**.

**You should see:** your dongle listed by its name, with its switch on. If it isn't listed, unplug it, plug it in again, and run `sentinel-air doctor`.

## 5. Choose the dongle for aircraft

1. In **Settings**, go to **AIR**, open **DATA SOURCES** and find **ADS-B SDR**.
2. Choose your dongle, then click **APPLY CHANGES**.
3. Close Settings.

**You should see:** the map, with aircraft on it as their signals are heard. That can take a minute. If a message says something **is using this device**, press **TAKE CONTROL**: a dongle does one job at a time.

## 6. Find an aircraft

1. Open the **FILTER** tab in the side panel. If you can't see the panel, the button at the bottom left opens it.
2. Type a callsign in the search box, or pick an aircraft from the list.

**You should see:** the aircraft's details open, with its height, speed and heading, and the map move to it. The buttons under **FILTER** switch between all, civil and military aircraft, airports and military bases.

## 7. Get alerts

- **For one aircraft:** open it in the list, then press the bell, **Enable alerts**.
- **For any aircraft near you:** in **Settings**, go to **AIR**, open **ALERTS** and find **Overhead Aircraft Alerts**. Switch on **Civil**, **Military** or both, set a **Radius**, then click **APPLY CHANGES**.

**You should see:** the bell or switch lit. Emergency codes (7700, 7600 and 7500) always raise an alert. To see or cancel your alerts, open **ALERTS** in **Settings › App Settings**.

## Everyday use

On Linux, starting, stopping and restarting need `sudo`; on a Mac, leave it out.

| To | Run |
| --- | --- |
| Start | `sudo sentinel-air start` |
| Stop | `sudo sentinel-air stop` (your settings are kept) |
| Update | `sentinel-air update` |
| See what's wrong | `sentinel-air status`, then `sentinel-air doctor` |
| Read the log | `sentinel-air logs` |

For backups, HTTPS and removing it, see the [README](https://github.com/barrygee/sentinel-air#everyday-use).
