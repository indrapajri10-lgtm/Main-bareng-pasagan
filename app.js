// PWA Registration, Install Prompt (Android & iOS) & Auto Landscape Fullscreen
(function () {
  let deferredPrompt = null;

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          console.log('[PWA] Service Worker terdaftar:', reg.scope);
        })
        .catch((err) => {
          console.warn('[PWA] Gagal mendaftarkan Service Worker:', err);
        });
    });
  }

  // Deteksi iOS Safari & Mode Standalone
  const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true;

  // Tangkap event install untuk Android / Chrome
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = document.getElementById('btn-install-pwa') || document.getElementById('installBtn');
    if (installBtn) {
      installBtn.style.display = 'inline-flex';
      installBtn.onclick = () => triggerInstall();
    }
  });

  // Fungsi global untuk memicu install app
  window.triggerInstall = async function () {
    if (isStandalone) {
      alert('Aplikasi Dua Hati Satu Jalan sudah terpasang! 💖');
      return;
    }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log('[PWA] Pilihan install Android:', outcome);
      deferredPrompt = null;
      const installBtn = document.getElementById('btn-install-pwa') || document.getElementById('installBtn');
      if (installBtn && outcome === 'accepted') {
        installBtn.style.display = 'none';
      }
    } else if (isIOS) {
      alert(
        'Cara install di iPhone / iPad (Safari):\n' +
        '1. Ketuk tombol Bagikan (ikon kotak dengan panah ke atas).\n' +
        '2. Gulir ke bawah lalu pilih "Tambahkan ke Layar Utama" (Add to Home Screen).\n' +
        '3. Ketuk "Tambah" (Add).'
      );
    } else {
      alert(
        'Untuk memasang aplikasi ini:\n' +
        '• Android (Chrome): Ketuk menu titik tiga (⋮) lalu pilih "Instal aplikasi" / "Tambahkan ke layar utama".\n' +
        '• iPhone (Safari): Ketuk ikon Bagikan lalu pilih "Tambahkan ke Layar Utama".'
      );
    }
  };

  // Auto Landscape & Fullscreen helper
  window.enterLandscapeFullscreen = async function () {
    const el = document.documentElement;
    try {
      if (el.requestFullscreen && !document.fullscreenElement) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen && !document.webkitFullscreenElement) {
        el.webkitRequestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (err) {
      // Abaikan jika browser membatasi fullscreen otomatis
    }
  };

  // Aktifkan fullscreen saat sentuhan/klik pertama jika belum standalone
  let interacted = false;
  function onFirstInteract() {
    if (interacted) return;
    interacted = true;
    window.enterLandscapeFullscreen();
  }
  window.addEventListener('pointerdown', onFirstInteract, { passive: true, once: true });
})();
