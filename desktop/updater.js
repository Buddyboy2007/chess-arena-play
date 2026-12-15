// Auto-update on launch: checks the latest release, replaces the app file when a newer build is published, then restarts.
const {app, net} = require('electron');
const fs = require('fs');
const path = require('path');
const {spawn} = require('child_process');

const API = 'https://api.github.com/repos/Buddyboy2007/chess-arena-play/releases/tags/v1.0.0';
const marker = () => path.join(app.getPath('userData'), 'update-marker.json');
const readMarker = () => { try { return JSON.parse(fs.readFileSync(marker(), 'utf8')); } catch { return null; } };
const buildTime = () => { try { return Date.parse(JSON.parse(fs.readFileSync(path.join(__dirname, 'buildinfo.json'), 'utf8')).built) || 0; } catch { return 0; } };

async function checkForUpdate() {
  const target = process.platform === 'win32' ? process.env.PORTABLE_EXECUTABLE_FILE : process.env.APPIMAGE;
  if (!app.isPackaged || !target) return;
  const wanted = process.platform === 'win32' ? '-win.exe' : '-linux.AppImage';
  const reply = await net.fetch(API, {headers:{Accept:'application/vnd.github+json'}});
  if (!reply.ok) return;
  const asset = (await reply.json()).assets?.find(item => item.name.endsWith(wanted));
  if (!asset) return;
  const stamp = String(asset.id) + ':' + asset.updated_at;
  const known = readMarker();
  // First run: this copy is current unless the release was republished well after it was built.
  if (!known) {
    const newer = Date.parse(asset.updated_at) - buildTime() > 20 * 60 * 1000;
    if (!newer) { fs.writeFileSync(marker(), JSON.stringify({stamp})); return; }
  } else if (known.stamp === stamp) return;
  const download = await net.fetch(asset.browser_download_url);
  if (!download.ok) return;
  const bytes = Buffer.from(await download.arrayBuffer());
  if (bytes.length < 1_000_000 || (asset.size && bytes.length !== asset.size)) return;
  const staged = target + '.new';
  fs.writeFileSync(staged, bytes, {mode:0o755});
  fs.writeFileSync(marker(), JSON.stringify({stamp}));
  const args = process.argv.slice(1);
  if (process.platform === 'win32') {
    const script = 'ping -n 3 127.0.0.1 >nul & move /y "' + staged + '" "' + target + '" & start "" "' + target + '"';
    spawn('cmd.exe', ['/c', script], {detached:true, stdio:'ignore', windowsHide:true}).unref();
  } else {
    const quote = text => "'" + String(text).replace(/'/g, "'\\''") + "'";
    const script = 'sleep 2; mv -f ' + quote(staged) + ' ' + quote(target) + '; exec ' + quote(target) + ' ' + args.map(quote).join(' ');
    spawn('/bin/sh', ['-c', script], {detached:true, stdio:'ignore'}).unref();
  }
  app.exit(0);
}
module.exports = {checkForUpdate};
