self.addEventListener('push', (event) => {
  let data = { title: 'SKZ Tamagotchi', body: 'Ton membre a besoin de toi !' };
  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (_) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './egg.png',
      badge: './egg.png',
      data: { url: '/Stray-kids-Tamagochi/' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/Stray-kids-Tamagochi/';
  event.waitUntil(clients.openWindow(targetUrl));
});
