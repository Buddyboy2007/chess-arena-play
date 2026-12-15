const {app, BrowserWindow, protocol, net, shell, Menu} = require('electron');
const path = require('path');
const {pathToFileURL} = require('url');

protocol.registerSchemesAsPrivileged([{scheme:'chessbrawl',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);

function createWindow() {
  const win = new BrowserWindow({width:1440,height:920,minWidth:900,minHeight:600,backgroundColor:'#1f1f1d',title:'ChessBrawl',autoHideMenuBar:true,
    webPreferences:{backgroundThrottling:false,autoplayPolicy:'no-user-gesture-required'}});
  Menu.setApplicationMenu(null);
  win.loadURL('chessbrawl://app/index.html');
  win.webContents.setWindowOpenHandler(({url}) => {shell.openExternal(url);return {action:'deny'};});
}

app.whenReady().then(() => {
  const root = path.join(__dirname, 'site');
  protocol.handle('chessbrawl', request => {
    const url = new URL(request.url);
    const file = path.normalize(path.join(root, decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) return new Response('Forbidden', {status:403});
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  app.on('activate', () => {if (!BrowserWindow.getAllWindows().length) createWindow();});
});
app.on('window-all-closed', () => app.quit());
