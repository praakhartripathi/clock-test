const { app, BrowserWindow, Menu, Notification, Tray, nativeImage, ipcMain } = require("electron");
const path = require("path");

let mainWindow;
let tray;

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
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  mainWindow.loadFile("index.html");

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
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
