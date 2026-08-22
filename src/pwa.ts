import { registerSW } from 'virtual:pwa-register';

// Auto-register service worker for offline caching with silent auto-updates
registerSW({
  immediate: true,
  onNeedRefresh() {
    // Automatically reloads when a new version is pushed so players are never stuck on old code
  },
  onOfflineReady() {
    console.log('Bass Bingo is ready to play offline!');
  },
});
