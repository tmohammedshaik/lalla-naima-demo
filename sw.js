// LOT 6 (17/12/2026) : recoit les notifications de la boite d'envoi (migration
// 103) et les affiche, meme appli fermee. Un toucher ouvre l'appli.
self.addEventListener('push', (evenement) => {
  let d = {};
  try { d = evenement.data ? evenement.data.json() : {}; } catch (e) { d = {}; }
  evenement.waitUntil(self.registration.showNotification(d.titre || 'Lala Naima', {
    body: d.corps || '',
    icon: '/icones/icone-192.png',
    badge: '/icones/icone-192.png',
    data: { url: d.url || '/connexion' },
  }));
});

self.addEventListener('notificationclick', (evenement) => {
  evenement.notification.close();
  // Toujours chez nous : une adresse exterieure retombe sur l'entree.
  const voulue = new URL((evenement.notification.data && evenement.notification.data.url) || '/connexion', self.location.origin);
  const cible = voulue.origin === self.location.origin ? voulue.href : self.location.origin + '/connexion';
  evenement.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const f of fenetres) {
      if (!('focus' in f)) continue;
      await f.focus();
      // Une page que ce service ne pilote pas encore refuse d'etre deplacee.
      try { return await f.navigate(cible); } catch (e) { return f; }
    }
    return self.clients.openWindow(cible);
  })());
});
