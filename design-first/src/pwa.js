(() => {
  const status=document.getElementById('offlineStatus');
  const release='__DL06C_RELEASE__';
  if(!status)return;
  const set=(state, message)=>{status.dataset.state=state;status.textContent=message};
  if(!('serviceWorker' in navigator)||!window.isSecureContext){set('unsupported','Çevrimdışı kurulum için HTTPS veya yerel sunucu gerekli.');return}
  const check=async reg=>{
    if(reg.waiting){set('update','Yeni sürüm hazır. Uygulamanın bütün açık pencerelerini kapatıp yeniden açın.');return}
    const key='astro-nova-dl06c:'+reg.scope+':'+release;
    if(!navigator.serviceWorker.controller || !(await caches.has(key))){set('preparing','Çevrimdışı dosyalar hazırlanıyor…');return}
    const cache=await caches.open(key);
    const ready=await Promise.all(['index.html','runtime.html','design.js','design.css','catalog.js','manifest.webmanifest'].map(p=>cache.match(new URL(p,reg.scope).href)));
    if(ready.every(Boolean))set('ready',navigator.onLine?'Çevrimdışı kullanıma hazır':'Çevrimdışı · Motor hazır');
    else set('error','Çevrimdışı dosyalar eksik. İnternet bağlantısıyla tekrar açın.');
  };
  const register=async()=>{
    set('preparing','Çevrimdışı dosyalar hazırlanıyor…');
    try{
      const existing=await navigator.serviceWorker.getRegistration('./');
      const reg=existing&&!navigator.onLine?existing:await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      const watch=worker=>worker?.addEventListener('statechange',()=>{if(worker.state==='redundant')set('error','Çevrimdışı kurulum tamamlanamadı.');else check(reg).catch(()=>{});});
      watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
      navigator.serviceWorker.addEventListener('controllerchange',()=>check(reg).catch(()=>{}));
      for(const ev of ['online','offline'])window.addEventListener(ev,()=>check(reg).catch(()=>{}));
      await check(reg);
      // A failed update while offline does not invalidate an already cached release.
      if(navigator.onLine)reg.update().catch(()=>{});
      navigator.serviceWorker.ready.then(()=>check(reg)).catch(()=>{});
    }catch(err){set('error','Çevrimdışı kurulum şu anda yapılamadı.')}
  };register();
})();
