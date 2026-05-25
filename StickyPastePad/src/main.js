const { app, BrowserWindow, ipcMain, clipboard, nativeTheme } = require("electron");
const path = require("path");
const fs = require("fs/promises");
const { execFile } = require("child_process");

const APP_TITLE = "Sticky Copy/Paster";

function safeJsonParse(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

async function readJson(filePath, fallback) {
  try {
    const text = await fs.readFile(filePath, "utf-8");
    return safeJsonParse(text, fallback);
  } catch {
    return fallback;
  }
}

async function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmp = `${filePath}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmp, filePath);
}

function createWindow() {
  const preload = path.join(__dirname, "preload.js");
  const indexHtml = path.join(__dirname, "renderer", "index.html");

  const win = new BrowserWindow({
    title: APP_TITLE,
    width: 460,
    height: 360,
    minWidth: 420,
    minHeight: 260,
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#0f1115" : "#ffffff",
    skipTaskbar: false,
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.setMenuBarVisibility(false);
  win.loadFile(indexHtml);

  return win;
}

function sendCtrlV() {
  // Best-effort Windows paste into the currently active app using SendKeys.
  // This avoids native modules and works well for the "paste into browser" workflow.
  return new Promise((resolve, reject) => {
    execFile(
      "powershell",
      ["-NoProfile", "-Command", "$ws = New-Object -ComObject WScript.Shell; $ws.SendKeys('^v')"],
      { windowsHide: true },
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

function sendKeysTypeText({ text, delayMs = 18, clearFirst = true }) {
  // Types into the currently active window using WScript.Shell.SendKeys, one character at a time.
  // This behaves more like "real typing" than directly setting value or pasting.
  return new Promise((resolve, reject) => {
    const script = `
$ws = New-Object -ComObject WScript.Shell
$t = $env:STICKY_TEXT
$delay = [int]$env:STICKY_DELAY
$clear = $env:STICKY_CLEAR
if ($clear -eq '1') {
  $ws.SendKeys('^a')
  Start-Sleep -Milliseconds 30
  $ws.SendKeys('{BACKSPACE}')
  Start-Sleep -Milliseconds 30
}
foreach ($ch in $t.ToCharArray()) {
  $ws.SendKeys($ch)
  Start-Sleep -Milliseconds $delay
}
`;
    execFile(
      "powershell",
      ["-NoProfile", "-Command", script],
      {
        windowsHide: true,
        env: {
          ...process.env,
          STICKY_TEXT: (text ?? "").toString(),
          STICKY_DELAY: String(delayMs),
          STICKY_CLEAR: clearFirst ? "1" : "0"
        }
      },
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

app.whenReady().then(async () => {
  const userDataDir = app.getPath("userData");
  const settingsPath = path.join(userDataDir, "settings.json");

  const settings = await readJson(settingsPath, {
    pinned: true
  });

  const win = createWindow();

  const applyPinned = (pinned) => {
    try {
      win.setAlwaysOnTop(!!pinned, "screen-saver");
      win.setVisibleOnAllWorkspaces(!!pinned, { visibleOnFullScreen: true });
      // When pinned, keep it click-able but don't steal focus from the browser
      // so clicks can still paste into the currently focused input.
      win.setFocusable(!pinned ? true : false);
    } catch {
      // ignore
    }
  };

  applyPinned(settings.pinned);

  ipcMain.handle("app:load", async () => {
    const freshSettings = await readJson(settingsPath, settings);
    return { settings: freshSettings };
  });

  ipcMain.handle("app:setPinned", async (_event, pinned) => {
    const next = { ...(await readJson(settingsPath, settings)), pinned: !!pinned };
    await writeJsonAtomic(settingsPath, next);
    applyPinned(next.pinned);
    return next;
  });

  ipcMain.handle("clipboard:copy", async (_event, text) => {
    clipboard.writeText((text ?? "").toString());
    return { ok: true };
  });

  ipcMain.handle("clipboard:paste", async (_event, text) => {
    // Legacy name kept for renderer API; implementation uses real typing.
    await sleep(20);
    await sendKeysTypeText({ text, delayMs: 18, clearFirst: true });
    return { ok: true };
  });

  win.on("close", async () => {
    // Persist last bounds for convenience (best-effort).
    try {
      const bounds = win.getBounds();
      const next = { ...(await readJson(settingsPath, settings)), bounds };
      await writeJsonAtomic(settingsPath, next);
    } catch {
      // ignore
    }
  });

  // Restore bounds after first show (if available).
  win.once("ready-to-show", async () => {
    const fresh = await readJson(settingsPath, settings);
    if (fresh.bounds) {
      try {
        win.setBounds(fresh.bounds);
      } catch {
        // ignore
      }
    }
    win.show();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
