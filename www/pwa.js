(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const status = document.createElement('div');
  status.setAttribute('role','status');
  status.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:99999;background:#101d37;color:white;padding:8px 12px;border-radius:8px;font:13px system-ui;max-width:90vw;text-align:center;pointer-events:none';
  document.body.append(status);
  const show = message => {status.textContent=message;};
  show('Çevrimdışı dosyalar hazırlanıyor…');
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'}).then(reg => {
    if (reg.waiting) show('Yeni sürüm hazır. Tüm uygulama pencerelerini kapatıp yeniden açın.');
    reg.addEventListener('updatefound', () => {
      const worker=reg.installing;
      if(worker) worker.addEventListener('statechange',()=>{
        if(worker.state==='installed' && navigator.serviceWorker.controller) show('Yeni sürüm hazır. Tüm uygulama pencerelerini kapatıp yeniden açın.');
        if(worker.state==='redundant') show('Çevrimdışı kurulum tamamlanamadı.');
      });
    });
    return reg.update().catch(()=>{}).then(()=>navigator.serviceWorker.ready);
  }).then(async () => {
    const cache=await caches.open('astro-nova-pwa-web-03');
    if(await cache.match('./index.html')) { if(!status.textContent.startsWith('Yeni sürüm')) {show('Çevrimdışı dosyalar hazır');setTimeout(()=>{if(status.textContent==='Çevrimdışı dosyalar hazır')status.remove();},4000);} }
    else show('Çevrimdışı dosyalar henüz hazır değil.');
  }).catch(()=>show('Çevrimdışı kurulum başarısız. İnternet bağlantısını kontrol edin.'));
})();
