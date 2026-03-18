const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pomodoreAPI", {
  notifyCycleComplete: (payload) => ipcRenderer.invoke("notify-cycle-complete", payload),
  syncCompactTimer: (payload) => ipcRenderer.send("compact-timer:sync", payload),
  showCompactTimer: () => ipcRenderer.send("compact-timer:show"),
  hideCompactTimer: () => ipcRenderer.send("compact-timer:hide"),
  onCompactTimerState: (callback) => ipcRenderer.on("mini-timer-state", (_, payload) => callback(payload)),
  toggleMainWindow: () => ipcRenderer.invoke("compact-timer:toggle-main")
});
