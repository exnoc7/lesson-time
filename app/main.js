// 레슨 시간이에요 - 윈도우 앱
// 게임은 GitHub Pages 주소에서 불러와요. index.html만 고쳐 올리면 앱을 다시 켤 때 바로 반영돼요.
const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');
const GAME_URL = 'https://exnoc7.github.io/lesson-time/';
let win;

function loadGame() {
  win.loadURL(GAME_URL + '?app=1&t=' + Date.now());
}

function create() {
  win = new BrowserWindow({
    width: 1280, height: 800, fullscreen: true, backgroundColor: '#000000',
    autoHideMenuBar: true, title: '레슨 시간이에요', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: false }
  });
  win.setMenu(null);
  // 마우스 잠금(시점 돌리기) 허용
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(true));
  // Esc와 전체화면 키는 앱이 직접 처리해요 (브라우저처럼 마우스가 풀리지 않게)
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'Escape') {
      e.preventDefault();
      win.webContents.executeJavaScript('window.__appEsc && window.__appEsc()', true).catch(() => {});
    } else if (input.key === 'F11' || (input.alt && input.key === 'Enter')) {
      e.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });
  // 인터넷이 안 될 때 안내 화면
  win.webContents.on('did-fail-load', (e, code, desc, url, isMainFrame) => {
    if (isMainFrame && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'));
  });
  // 항상 최신 버전을 받도록 캐시를 비우고 시작해요
  session.defaultSession.clearCache().finally(loadGame);
}

// 게임이 "마우스 다시 잡아 줘" 하면, 클릭한 것과 같은 효과로 잠가 줘요
ipcMain.on('relock', e => {
  e.sender.executeJavaScript('window.__appRelock && window.__appRelock()', true).catch(() => {});
});
ipcMain.on('retry', () => loadGame());
ipcMain.on('quit', () => app.quit());

app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
