// LOT 6 (17/12/2026) : recoit les notifications de la boite d'envoi (migration
// 103) et les affiche, meme appli fermee. Un toucher ouvre l'appli.
self.addEventListener('push', (evenement) => {
  let d = {};
  try { d = evenement.data ? evenement.data.json() : {}; } catch (e) { d = {}; }
  evenement.waitUntil(self.registration.showNotification(d.titre || 'Lala Naima', {
    body: d.corps || '',
    icon: '/icones/icone-192.png',
    badge: '/icones/icone-192.png',
    data: { url: d.url || '/' },
  }));
});

self.addEventListener('notificationclick', (evenement) => {
  evenement.notification.close();
  const cible = evenement.notification.data && evenement.notification.data.url || '/';
  evenement.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const f of fenetres) if ('focus' in f) return f.focus();
    return self.clients.openWindow(cible);
  })());
});
