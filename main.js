const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const db = require('./db');

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile('index.html');
}

app.whenReady().then(() => {
  db.init();

  ipcMain.handle('dishes:list', () => db.listDishes());
  ipcMain.handle('dishes:add', (_e, name, notes) => db.addDish(name, notes));
  ipcMain.handle('dishes:delete', (_e, id) => db.deleteDish(id));
  ipcMain.handle('plan:get', () => db.getPlan());
  ipcMain.handle('plan:set', (_e, day, dishId) => db.setPlan(day, dishId));
  ipcMain.handle('plan:shuffle', () => db.shuffle());

  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
