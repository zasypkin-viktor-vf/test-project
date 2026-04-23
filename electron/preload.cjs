const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("reviewBot", {
  postReview: (payload) => ipcRenderer.invoke("review-bot:post-review", payload),
});
