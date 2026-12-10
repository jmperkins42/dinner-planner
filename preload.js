const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  listDishes: () => ipcRenderer.invoke('dishes:list'),
  addDish: (name, notes) => ipcRenderer.invoke('dishes:add', name, notes),
  deleteDish: (id) => ipcRenderer.invoke('dishes:delete', id),
  getPlan: () => ipcRenderer.invoke('plan:get'),
  setPlan: (day, dishId) => ipcRenderer.invoke('plan:set', day, dishId),
  shuffle: () => ipcRenderer.invoke('plan:shuffle')
});
