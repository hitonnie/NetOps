/**
 * Packet Patrol desktop shell (Electron).
 *
 * Serves the same production build the browser version uses (dist/) from a
 * private app://netops origin inside a locked-down window: no Node access in
 * the page, no navigation away from the game, no permission prompts.
 * Autosave writes a real file: %APPDATA%\NetOps\saves\autosave.json (plus a backup of the
 * previous save), through the small bridge in preload.cjs.
 *
 * Set NETOPS_DEV_URL=http://localhost:5173 to point the window at the Vite dev server instead.
 */
const { app, BrowserWindow, ipcMain, Menu, net, protocol, session, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createSaveStore } = require('./save-store.cjs');

const DIST = path.join(__dirname, '..', 'dist');
const ORIGIN = 'app://netops';
const DEV_URL = app.isPackaged ? '' : process.env.NETOPS_DEV_URL || '';
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

// Keep the existing profile and saves when upgrading from NetOps.
const profileDirectory = path.join(app.getPath('appData'), 'NetOps');
fs.mkdirSync(profileDirectory, { recursive: true });
app.setPath('userData', profileDirectory);

if (!app.requestSingleInstanceLock()) app.quit();
app.setAppUserModelId('com.hitonnie.netops');

/** @type {BrowserWindow | null} */
let win = null;

function serveGame() {
  protocol.handle('app', async (req) => {
    const url = new URL(req.url);
    if (url.host !== 'netops') return new Response('Not found', { status: 404 });
    let rel;
    try {
      rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    } catch {
      return new Response('Invalid path', { status: 400 });
    }
    const file = path.normalize(path.join(DIST, rel));
    if (!file.startsWith(DIST + path.sep)) return new Response('Forbidden', { status: 403 });
    try {
      const res = await net.fetch(pathToFileURL(file).toString());
      const headers = new Headers(res.headers);
      headers.set('Content-Security-Policy', CSP);
      return new Response(res.body, { status: res.status, headers });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
}

function isGameUrl(href) {
  try {
    const url = new URL(href);
    if (url.protocol === 'app:' && url.host === 'netops' && !url.username && !url.password) return true;
    return DEV_URL !== '' && url.origin === new URL(DEV_URL).origin;
  } catch {
    return false;
  }
}

/** Only the main game frame may use the save bridge. */
function trusted(e) {
  return e.sender === win?.webContents && e.senderFrame?.parent === null && isGameUrl(e.senderFrame.url);
}

function registerSaveFile() {
  const dir = path.join(app.getPath('userData'), 'saves');
  const saves = createSaveStore(dir);
  ipcMain.on('netops:setup-language', (e) => {
    e.returnValue = '';
    if (!trusted(e) || !app.isPackaged) return;
    try {
      const file = path.join(path.dirname(process.execPath), 'setup-language.txt');
      if (fs.statSync(file).size > 5) return;
      const language = fs.readFileSync(file, 'utf8').trim();
      if (['en', 'fr', 'zh-CN', 'es', 'it', 'ja', 'ru', 'pt-PT'].includes(language)) e.returnValue = language;
    } catch { /* Existing installations may have no setup language. */ }
  });
  ipcMain.on('netops:save-location', (e) => {
    e.returnValue = trusted(e) ? saves.file : '';
  });
  ipcMain.on('netops:save-read', (e, fromBackup) => {
    e.returnValue = trusted(e) ? saves.read(fromBackup === true) : null;
  });
  ipcMain.on('netops:save-write', (e, json) => {
    e.returnValue = trusted(e) && saves.write(json);
  });
  ipcMain.handle('netops:save-open-folder', async (e) => {
    if (!trusted(e)) return false;
    try {
      fs.mkdirSync(dir, { recursive: true });
      return (await shell.openPath(dir)) === '';
    } catch {
      return false;
    }
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 480,
    minHeight: 360,
    show: false,
    backgroundColor: '#0b0b0e',
    title: 'Packet Patrol: Office Network Engineer',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.cjs'),
      spellcheck: false,
      devTools: !app.isPackaged,
    },
  });
  win.once('ready-to-show', () => {
    win?.maximize();
    win?.show();
  });

  const wc = win.webContents;
  // keep the player inside the game; real web links open in the default browser
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) void shell.openExternal(url).catch(() => {});
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e, url) => {
    if (!isGameUrl(url)) e.preventDefault();
  });
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown' || !win) return;
    if (input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      e.preventDefault();
    } else if (input.key === 'F12' && !app.isPackaged) {
      wc.toggleDevTools();
      e.preventDefault();
    }
  });
  win.on('closed', () => {
    win = null;
  });

  win.loadURL(DEV_URL || `${ORIGIN}/index.html`);
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  serveGame();
  registerSaveFile();
  createWindow();
});

// make sure the last autosave reaches disk before the process exits
app.on('before-quit', () => {
  if (app.isReady()) session.defaultSession.flushStorageData();
});
app.on('window-all-closed', () => app.quit());
