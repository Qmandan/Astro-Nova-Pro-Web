(() => {
  const status=document.getElementById('offlineStatus');
  const release='__DL06C_RELEASE__';
  if(!status)return;
  const set=(state, message)=>{status.dataset.state=state;status.textContent=message};
  if(!('serviceWorker' in navigator)||!window.isSecureContext){set('unsupported','Çevrimdışı kurulum için HTTPS veya yerel sunucu gerekli.');return}
  const controls=document.createElement('div');
  controls.id='pwaReleaseControls';
  controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0';
  const version=document.createElement('small');version.textContent='Sürüm: '+release.slice(0,12);
  const button=document.createElement('button');button.type='button';button.textContent='Güncellemeleri kontrol et';
  controls.append(version,button);status.after(controls);
  let registration, activating=false, checking=false;
  const check=async reg=>{
    if(reg.waiting){button.textContent='Güncellemeyi yükle';set('update','Yeni sürüm hazır. Kaydedilmemiş çalışmalarınızı kaydedip güncellemeyi yükleyin.');return}
    button.textContent='Güncellemeleri kontrol et';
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
      registration=reg;
      const refresh=async(manual=false)=>{
        if(checking||!navigator.onLine)return;
        checking=true;
        try{await reg.update();await check(reg);if(manual&&!reg.waiting&&!reg.installing)set('ready','Güncelleme kontrolü tamamlandı. Yeni sürüm bulunamadı.');}
        catch{if(manual)set('error','Güncelleme kontrolü başarısız. Daha sonra tekrar deneyin.');}
        finally{checking=false;}
      };
      button.addEventListener('click',async()=>{
        if(reg.waiting){
          if(!window.confirm('Kaydedilmemiş çalışmalarınızı kaydettiniz mi? Uygulama yeniden açılacak.'))return;
          activating=true;
          reg.waiting.postMessage({type:'ANP_ACTIVATE_UPDATE'});
          set('update','Güncelleme etkinleştiriliyor…');
        }else if(!navigator.onLine)set('error','Güncelleme için internet bağlantısı gerekli.');
        else await refresh(true);
      });
      window.addEventListener('online',()=>refresh());
      window.addEventListener('pageshow',()=>refresh());
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
      setInterval(()=>{if(!document.hidden)refresh()},300000);
      const watch=worker=>worker?.addEventListener('statechange',()=>{if(worker.state==='redundant')set('error','Çevrimdışı kurulum tamamlanamadı.');else check(reg).catch(()=>{});});
      watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
      navigator.serviceWorker.addEventListener('controllerchange',()=>{if(activating){window.location.reload();return}check(reg).catch(()=>{});});
      for(const ev of ['online','offline'])window.addEventListener(ev,()=>check(reg).catch(()=>{}));
      await check(reg);
      // A failed update while offline does not invalidate an already cached release.
      if(navigator.onLine)refresh();
      navigator.serviceWorker.ready.then(()=>check(reg)).catch(()=>{});
    }catch(err){set('error','Çevrimdışı kurulum şu anda yapılamadı.')}
  };register();
})();
