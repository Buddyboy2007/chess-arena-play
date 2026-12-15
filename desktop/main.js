const {app, BrowserWindow, protocol, net, shell, Menu, ipcMain} = require('electron');
const path = require('path');
const fs = require('fs');

// One copy at a time: two copies sharing a save folder can wipe each other's data.
if (!app.requestSingleInstanceLock()) app.exit(0);
app.on('second-instance', () => { const win = BrowserWindow.getAllWindows()[0]; if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

// Save folder: every profile and picture is written to a real file the moment it changes.
const saveDir = () => path.join(app.getPath('userData'), 'saves');
const safe = name => /^[a-z0-9_-]{1,80}$/i.test(name);
ipcMain.on('disk-get', (event, name) => { try { event.returnValue = safe(name) ? fs.readFileSync(path.join(saveDir(), name + '.json'), 'utf8') : null; } catch { event.returnValue = null; } });
ipcMain.on('disk-set', (event, name, text) => {
  try {
    if (!safe(name)) throw new Error('bad name');
    fs.mkdirSync(saveDir(), {recursive:true});
    const file = path.join(saveDir(), name + '.json'), temp = file + '.tmp';
    const fd = fs.openSync(temp, 'w'); fs.writeSync(fd, text); fs.fsyncSync(fd); fs.closeSync(fd);
    fs.renameSync(temp, file);
    event.returnValue = true;
  } catch { event.returnValue = false; }
});
ipcMain.on('disk-all', (event, prefix) => {
  const out = {};
  try { for (const file of fs.readdirSync(saveDir())) if (file.startsWith(prefix) && file.endsWith('.json')) out[file.slice(0, -5)] = fs.readFileSync(path.join(saveDir(), file), 'utf8'); } catch {}
  event.returnValue = out;
});
const {pathToFileURL} = require('url');
const {checkForUpdate} = require('./updater');

protocol.registerSchemesAsPrivileged([{scheme:'chessbrawl',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);

function createWindow() {
  const win = new BrowserWindow({width:1440,height:920,minWidth:900,minHeight:600,backgroundColor:'#1f1f1d',title:'ChessBrawl',autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.js'),backgroundThrottling:false,autoplayPolicy:'no-user-gesture-required'}});
  Menu.setApplicationMenu(null);
  win.loadURL('chessbrawl://app/index.html');
  win.webContents.setWindowOpenHandler(({url}) => {shell.openExternal(url);return {action:'deny'};});
}

app.whenReady().then(() => {
  // The community roster (pictures included) must be readable from the app's own origin.
  const root = path.join(__dirname, 'site');
  const ROSTER = 'https://chessbrawl-roster-4644hk.claywaffle4.chatgpt.site';
  const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,PUT,DELETE,OPTIONS'};
  protocol.handle('chessbrawl', async request => {
    const url = new URL(request.url);
    if (url.host === 'roster') {
      // The roster server only accepts the website's origin, so the app asks it as the website would.
      if (request.method === 'OPTIONS') return new Response(null, {status:204, headers:cors});
      const init = {method:request.method, headers:{Origin:'https://buddyboy2007.github.io', 'Content-Type':request.headers.get('content-type') || 'application/json'}};
      if (!['GET','HEAD'].includes(request.method)) init.body = await request.text();
      try {
        const reply = await net.fetch(ROSTER + url.pathname + url.search, init);
        return new Response(await reply.arrayBuffer(), {status:reply.status, headers:{...cors, 'Content-Type':reply.headers.get('content-type') || 'application/json'}});
      } catch (error) {
        return new Response(JSON.stringify({error:'The community roster is unavailable.'}), {status:502, headers:{...cors,'Content-Type':'application/json'}});
      }
    }
    const file = path.normalize(path.join(root, decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) return new Response('Forbidden', {status:403});
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  setTimeout(() => checkForUpdate().catch(() => {}), 4000);
  app.on('activate', () => {if (!BrowserWindow.getAllWindows().length) createWindow();});
});
app.on('window-all-closed', () => app.quit());
