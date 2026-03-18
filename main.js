const { app, BrowserWindow, Menu, Notification, Tray, nativeImage, ipcMain, screen } = require("electron");
const path = require("path");

let mainWindow;
let miniWindow;
let tray;

function getSharedWebPreferences() {
  return {
    preload: path.join(__dirname, "preload.js")
  };
}

function getMiniWindowBounds() {
  const { workArea } = screen.getPrimaryDisplay();
  const width = 220;
  const height = 120;
  const margin = 20;

  return {
    width,
    height,
    x: Math.round(workArea.x + workArea.width - width - margin),
    y: Math.round(workArea.y + margin)
  };
}

function createTray() {
  const icon = nativeImage.createFromDataURL(
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Ww4x6sAAAAASUVORK5CYII="
  );

  tray = new Tray(icon);
  tray.setToolTip("Pomodore");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      {
        label: "Show Pomodore",
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          }
        }
      },
      {
        label: "Quit",
        role: "quit"
      }
    ])
  );
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 460,
    height: 760,
    minWidth: 420,
    minHeight: 700,
    title: "Pomodore",
    backgroundColor: "#f5efe1",
    titleBarStyle: "hiddenInset",
    webPreferences: getSharedWebPreferences()
  });

  mainWindow.loadFile("index.html");

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function createMiniWindow() {
  miniWindow = new BrowserWindow({
    ...getMiniWindowBounds(),
    show: false,
    frame: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    movable: true,
    transparent: true,
    backgroundColor: "#00000000",
    hasShadow: true,
    roundedCorners: true,
    webPreferences: getSharedWebPreferences()
  });

  miniWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  miniWindow.loadFile("mini.html");
  miniWindow.on("close", (event) => {
    event.preventDefault();
    miniWindow.hide();
  });
}

app.whenReady().then(() => {
  createWindow();
  createMiniWindow();
  createTray();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
      createMiniWindow();
    } else if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.on("compact-timer:sync", (_, payload) => {
  if (miniWindow) {
    miniWindow.webContents.send("mini-timer-state", payload);
  }
});

ipcMain.on("compact-timer:show", () => {
  if (!miniWindow) {
    return;
  }

  miniWindow.setBounds(getMiniWindowBounds(), false);
  miniWindow.showInactive();
});

ipcMain.on("compact-timer:hide", () => {
  if (miniWindow) {
    miniWindow.hide();
  }
});

ipcMain.handle("compact-timer:toggle-main", () => {
  if (!mainWindow) {
    createWindow();
  }

  if (mainWindow.isVisible()) {
    mainWindow.hide();
    return;
  }

  mainWindow.show();
  mainWindow.focus();
});

ipcMain.handle("notify-cycle-complete", (_, payload) => {
  const notification = new Notification({
    title: payload.title,
    body: payload.body,
    silent: false
  });

  notification.show();

  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
  }
});
