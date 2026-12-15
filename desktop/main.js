const {app, BrowserWindow, protocol, net, shell, Menu, session} = require('electron');
const path = require('path');
const {pathToFileURL} = require('url');
const {checkForUpdate} = require('./updater');

protocol.registerSchemesAsPrivileged([{scheme:'chessbrawl',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}]);

function createWindow() {
  const win = new BrowserWindow({width:1440,height:920,minWidth:900,minHeight:600,backgroundColor:'#1f1f1d',title:'ChessBrawl',autoHideMenuBar:true,
    webPreferences:{backgroundThrottling:false,autoplayPolicy:'no-user-gesture-required'}});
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
