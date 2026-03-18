const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pomodoreAPI", {
  notifyCycleComplete: (payload) => ipcRenderer.invoke("notify-cycle-complete", payload)
});
