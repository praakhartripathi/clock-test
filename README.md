# Pomodore Desktop

Electron-based Pomodoro desktop app for macOS with:

- focus, short-break, and long-break cycles
- three built-in timing presets
- start, pause, reset, and skip controls
- desktop notifications between phases
- simple daily stats and recent-session history

## Requirements

- macOS
- Node.js and npm

## Install

```bash
npm install
```

## Open The App

From Terminal, move into the project and start Electron:

```bash
cd /Users/prakhartripathi/Documents/src/clock-test
npm start
```

This opens the app as a desktop window on your Mac.

## Create A macOS `.app` File

Build the app bundle with:

```bash
cd /Users/prakhartripathi/Documents/src/clock-test
npm install
npm run build:mac
```

The generated app bundle will be created here:

```bash
/Users/prakhartripathi/Documents/src/clock-test/dist/mac-arm64/Pomodore.app
```

To open that packaged app from Terminal:

```bash
open /Users/prakhartripathi/Documents/src/clock-test/dist/mac-arm64/Pomodore.app
```

If macOS warns that the app is unsigned, right-click `Pomodore.app` in Finder and choose `Open`.

## How To Use

1. Click `Start` to begin a focus session.
2. Click `Pause` to stop the timer temporarily.
3. Click `Reset` to restart the current phase.
4. Click `Skip` to move to the next break or focus block.
5. Choose `Classic`, `Deep`, or `Sprint` to change the timer rhythm.
6. After you press `Start`, a compact timer window appears at the top-right of the screen and stays above other windows.
7. Click `Open` on the compact timer window if you want to bring the main app window back into view.

## Notifications

The app uses macOS desktop notifications when a focus or break cycle ends. If notifications do not appear, check macOS notification permissions for Electron or your Terminal app.

## Notes

- This project currently runs in development mode with Electron via `npm start`.
- The packaged app is built into `dist/mac-arm64/Pomodore.app` with `npm run build:mac`.
- If Electron aborts on launch from a restricted environment, run the same commands directly in a normal macOS terminal session with desktop access.
