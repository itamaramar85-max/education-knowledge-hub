(() => {
  for (const label of document.querySelectorAll('[data-release]')) {
    const { version, updated } = window.educationRelease;
    label.textContent = `גרסה ${version} · עודכן ב-${updated}`;
  }

  const install = document.getElementById('install');
  if (install) {
    let deferredPrompt;
    const help = document.getElementById('install-help');
    const markInstalled = () => {
      deferredPrompt = undefined;
      install.hidden = true;
      help.hidden = true;
    };
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) markInstalled();
    window.addEventListener('appinstalled', markInstalled);
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
    });
    install.addEventListener('click', async () => {
      if (!deferredPrompt) {
        help.hidden = !help.hidden;
        return;
      }
      const prompt = deferredPrompt;
      deferredPrompt = undefined;
      await prompt.prompt();
    });
  }

  const share = document.getElementById('share');
  if (share) {
    const url = new URL(share.dataset.sharePath || './', location.href).href;
    share.href = 'https://wa.me/?text=' + encodeURIComponent((share.dataset.shareTitle || 'מרכז הידע הדיגיטלי – הדרכות למנהלים ולמורים') + '\n' + url);
  }

  const contact = window.educationContact;
  for (const link of document.querySelectorAll('[data-contact]')) {
    const target = link.dataset.contact === 'booking' ? contact.bookingUrl || contact.formUrl : contact.formUrl;
    if (target) {
      link.href = target;
      link.hidden = false;
    }
  }

  const online = document.getElementById('online');
  if (online) {
    const updateStatus = () => online.textContent = navigator.onLine ? '• מחובר' : '• ללא אינטרנט';
    updateStatus();
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((registration) => {
      const checkUpdate = () => {
        if (navigator.onLine) registration.update().catch(() => {});
      };
      window.addEventListener('focus', checkUpdate);
      window.addEventListener('online', checkUpdate);
    }).catch(() => {});
  }
})();
