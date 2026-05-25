const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("stickyApi", {
  load: () => ipcRenderer.invoke("app:load"),
  setPinned: (pinned) => ipcRenderer.invoke("app:setPinned", pinned),
  copy: (text) => ipcRenderer.invoke("clipboard:copy", text),
  paste: (text) => ipcRenderer.invoke("clipboard:paste", text)
});
