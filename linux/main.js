// Discrete Ops — Linux desktop wrapper.
// Text to speech goes through the PC's own speech system:
// speech-dispatcher (spd-say) first, then espeak-ng / espeak.
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const { spawn, spawnSync } = require('child_process');
const path = require('path');

let win = null;
let proc = null;
let engine = null;

function has(cmd) {
  try { return spawnSync('sh', ['-c', 'command -v ' + cmd], { encoding: 'utf8' }).status === 0; } catch (e) { return false; }
}
function findEngine() {
  if (has('spd-say')) return 'spd-say';
  if (has('espeak-ng')) return 'espeak-ng';
  if (has('espeak')) return 'espeak';
  return null;
}
function state(on) {
  if (win && !win.isDestroyed()) win.webContents.executeJavaScript(`window.onTtsState && window.onTtsState(${on})`).catch(() => {});
}
function stop() {
  if (proc) { try { proc.kill('SIGTERM'); } catch (e) {} proc = null; }
  if (engine === 'spd-say') { try { spawn('spd-say', ['-C'], { stdio: 'ignore' }).on('error', () => {}); } catch (e) {} }
}
function speak(text, rate) {
  stop();
  if (!engine || !text) return;
  const r = Math.max(0.5, Math.min(2, Number(rate) || 1));
  let args;
  if (engine === 'spd-say') args = ['-w', '-r', String(Math.round((r - 1) * 100)), '--', text];
  else args = ['-s', String(Math.round(175 * r)), '--', text];
  const p = spawn(engine, args, { stdio: 'ignore' });
  proc = p;
  state(true);
  const done = () => { if (proc === p) { proc = null; state(false); } };
  p.on('exit', done);
  p.on('error', done);
}

ipcMain.on('tts-ready', e => { e.returnValue = !!engine; });
ipcMain.on('tts-speak', (e, text, rate) => speak(text, rate));
ipcMain.on('tts-stop', () => { stop(); state(false); });

function createWindow() {
  win = new BrowserWindow({
    width: 560, height: 920, minWidth: 380, minHeight: 600,
    backgroundColor: '#0B1220', title: 'Discrete Ops', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false },
  });
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.on('closed', () => { stop(); win = null; });
}

app.whenReady().then(() => {
  engine = findEngine();
  Menu.setApplicationMenu(null);
  createWindow();
});
app.on('window-all-closed', () => { stop(); app.quit(); });
