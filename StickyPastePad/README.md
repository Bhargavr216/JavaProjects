# Sticky Paste Pad (Always-on-top)

A small Windows-style desktop helper that stays on top of your browser and lets you paste pre-defined values into the currently focused input.

## Features

- **Pin/Unpin** (Always-on-top toggle)
- **Table UI** (Name + Number + Paste button)
- **One-click typing into browser** (types into the currently focused input)
- **Local settings** (pinned state + window bounds)

## Run locally

1. Install dependencies:
   - `npm install`
2. Start the app:
   - `npm start`

## Notes

- Works best on Windows (uses PowerShell `WScript.Shell.SendKeys(...)`).
- Settings are stored under Electron `userData` (per-user, local only).
