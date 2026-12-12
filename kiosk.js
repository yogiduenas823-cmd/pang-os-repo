(() => {
  const host = document.createElement('div');
  host.setAttribute('aria-label', 'Kiosk status');
  document.body.append(host);

  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host {
        all: initial;
        color: #f8fafc;
        font: 14px/1.45 system-ui, sans-serif;
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 2147483647;
      }
      * { box-sizing: border-box; }
      button {
        align-items: center;
        background: #111827;
        border: 1px solid #475569;
        border-radius: 999px;
        color: inherit;
        cursor: pointer;
        display: flex;
        gap: 9px;
        min-height: 44px;
        padding: 8px 14px;
        touch-action: manipulation;
      }
      button:focus-visible { outline: 3px solid #60a5fa; outline-offset: 3px; }
      .dot { background: #22c55e; border-radius: 50%; height: 9px; width: 9px; }
      .dot.offline { background: #f87171; }
      .panel {
        background: #111827;
        border: 1px solid #475569;
        border-radius: 12px;
        bottom: 56px;
        box-shadow: 0 8px 30px #0009;
        padding: 16px;
        position: absolute;
        right: 0;
        width: min(340px, calc(100vw - 32px));
      }
      .panel[hidden] { display: none; }
      h2 { font-size: 16px; margin: 0 0 12px; }
      dl { display: grid; gap: 8px; grid-template-columns: 90px 1fr; margin: 0; }
      dt { color: #cbd5e1; }
      dd { margin: 0; }
      p { color: #cbd5e1; margin: 12px 0 0; }
    </style>
    <button type="button" aria-expanded="false" aria-controls="network-panel">
      <span class="dot" aria-hidden="true"></span>
      <span class="status">Checking network</span>
    </button>
    <section class="panel" id="network-panel" aria-label="Network and offline status" hidden>
      <h2>Pang OS kiosk status</h2>
      <dl>
        <dt>Connection</dt><dd class="connection">Checking…</dd>
        <dt>Offline app</dt><dd class="offline-app">Preparing…</dd>
        <dt>Wi-Fi</dt><dd>Managed by device OS</dd>
        <dt>Ethernet</dt><dd>Managed by device OS</dd>
      </dl>
      <p>This page can report the browser’s connection state, but it cannot scan for or join Wi-Fi networks or install network drivers. Configure Wi-Fi or Ethernet in the kiosk device’s operating system. “Online” does not guarantee internet access.</p>
    </section>
  `;

  const button = root.querySelector('button');
  const panel = root.querySelector('.panel');
  const dot = root.querySelector('.dot');
  const status = root.querySelector('.status');
  const connection = root.querySelector('.connection');
  const offlineApp = root.querySelector('.offline-app');

  function updateConnection() {
    const isOnline = navigator.onLine;
    status.textContent = isOnline ? 'Online' : 'Offline';
    connection.textContent = isOnline
      ? 'Network available; internet not verified'
      : 'No network connection';
    dot.classList.toggle('offline', !isOnline);
  }

  button.addEventListener('click', () => {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isExpanded));
    panel.hidden = isExpanded;
  });

  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  updateConnection();

  if (!('serviceWorker' in navigator)) {
    offlineApp.textContent = 'Unavailable in this browser; use HTTPS or localhost';
    return;
  }

  navigator.serviceWorker.register('./service-worker.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      offlineApp.textContent = 'Ready for offline launch';
    })
    .catch((error) => {
      offlineApp.textContent = 'Offline setup failed; serve this kiosk over HTTPS';
      console.error('Pang OS offline setup failed:', error);
    });
})();
