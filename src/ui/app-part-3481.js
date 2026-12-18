function workBindings() {
  bindMaster();r40MountStacks();
  if ($("openParan"))
    $("openParan").onclick = () => {
      cfg.parScope = 0;
      cfg.parKind = 0;
      cfg.parTime = cfg.mapTime || 0;
      cfg.parA = cfg.map || 0;
      cfg.parB = cfg.parA === 1 ? 0 : 1;
      go(72);
    };
  if ($("lifeForm")) rectBind();
  if ($("backup")) bindBackup();
  clearInterval(playing);
  playing = null;
  $("out").querySelectorAll("[data-jump]").forEach((b) => b.onclick = () => go(+b.dataset.jump));
  $("out").querySelectorAll("[data-case]").forEach((b) => b.onclick = () => restore(cases[+b.dataset.case]));
  $("out").querySelectorAll("[data-time]").forEach(
    (b) => b.onclick = () => {
      let v = stampUTC(+b.dataset.time);
      clearAtlas();
      fields.transit.value = v.slice(0, 10);
      fields.tt.value = v.slice(11);
      fields.tz.value = "+00:00";
      orders[2] = [0, 1];
      mode = 2;
      tab = 0;
      group = 0;
      openStudio(false);
      run();
      window.scrollTo(0, 0);
    }
  );
  if (!$("scrub")) return;
  const area = $("animated");
  let drag = null, queued = null, ignoreUntil = 0;
  function finish(e, commit) {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag; drag = null;
    if (queued != null) cancelAnimationFrame(queued);
    queued = null;
    area.classList.remove("sliding");
    if (d.active) {
      ignoreUntil = Date.now() + 350;
      if (commit && d.next !== cfg.frame) frame(d.next);
    }
    if (area.hasPointerCapture(e.pointerId)) area.releasePointerCapture(e.pointerId);
  }
  area.onpointerdown = (e) => {
    if (!e.isPrimary) { if (drag) finish({pointerId:drag.id}, false); return; }
    const img = e.target.closest(".stackImg");
    if (e.button !== 0 || !img) return;
    stop();
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,k:cfg.frame||0,next:cfg.frame||0,step:Math.max(8,Math.min(16,img.clientWidth/30)),active:false};
    area.setPointerCapture(e.pointerId);
  };
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.active) {
      if (Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx)*1.3) { finish(e,false); return; }
      if (Math.abs(dx)<5 || Math.abs(dx)<Math.abs(dy)) return;
      drag.active=true; area.classList.add("sliding");
    }
    drag.next=Math.max(-180,Math.min(180,drag.k+Math.round(dx/drag.step)));
    if (queued==null) queued=requestAnimationFrame(()=>{
      queued=null;
      if(drag && area.isConnected && drag.next!==cfg.frame) frame(drag.next);
    });
  }
  area.onpointermove=move;
  area.onpointerup=e=>{move(e);finish(e,true);};
  area.onpointercancel=area.onlostpointercapture=e=>finish(e,false);
  area.onclick = (e3) => {
    if (Date.now() < ignoreUntil && e3.target.closest(".stackImg")) e3.stopPropagation();
  };
  function frame(k) {
    k = Math.min(180, Math.max(-180, k));
    cfg.frame = k;
    $("scrub").value = k;
    let j = dates[1] + k * [1 / 1440, 1 / 24, 1, 7][cfg.stepAnim ?? 2], stamp = stampUTC(j);
    if (+stamp.slice(6, 10) > 2398 || +stamp.slice(6, 10) < 1801) {
      stop();
      html("animated", note("Tarih aralık dışında"));
      return;
    }
    let v = L(calc(j, E2)), a2 = L(charts[0][E2]);
    const title = stamp + " UTC · " + k + " adım";
    const rows = table(
      ["Transit", "Konum", "Ev", "Natal açı"],
      range(11).map((i2) => [
        body(i2),
        pos(v[i2]),
        home(v[i2], a2),
        trig(v[i2], a2)
      ])
    );
    const stack = area.querySelector(".stack");
    if (stack) {
      const order = stack.dataset.order.split(",").map(Number);
      const views = [{ name: "Natal", v: a2 }, { name: "Transit", v }];
      stack.dataset.views = encodeURIComponent(JSON.stringify(views));
      stack.querySelector(".stackImg").innerHTML = svgLayers(order.map((i2) => views[i2]), range(11), { aspect: true, orb, labels: true });r40MountStack(stack);
      stack.querySelector(".stackNote").textContent = "Evler ve eksenler iç halkaya göre · Ayrıntı için simgeye dokunun";
      area.querySelector("h3").textContent = title;
      $("frameRows").innerHTML = rows;
    } else {
      html("animated", head(title) + "<div class=twocol>" + wheel(a2, v) + "<div id=frameRows>" + rows + "</div></div>");r40MountStacks();
    }
    if (k === 180) stop();
  }
  function stop() {
    clearInterval(playing);
    playing = null;
    if ($("playT")) $("playT").textContent = "Oynat";
  }
  $("scrub").oninput = (e3) => {
    stop();
    frame(+e3.target.value);
  };
  for (let [id, d] of [
    ["plusT", 1],
    ["minusT", -1],
    ["zeroT", 0]
  ])
    $(id).onclick = () => {
      stop();
      frame(d ? cfg.frame + d : 0);
    };
  $("playT").onclick = () => {
    if (playing) return stop();
    if (cfg.frame >= 180) frame(0);
    $("playT").textContent = "Duraklat";
    playing = setInterval(() => {
      if ($("studio").hidden || page !== 61) return stop();
      frame(cfg.frame + 1);
    }, 350);
  };
  frame(cfg.frame || 0);
}
function launchTools(n2) {
  if (!charts) return msg("Hesaplama motoru yükleniyor");
  page = n2;
  openStudio(true);
}
$("timeHome").onclick = () => launchTools(61);
function shortcutView() {
  let m = location.hash.match(/^#analiz-(\d+)$/);
  if (m && +m[1] >= 1 && +m[1] <= titles.length) launchTools(+m[1]);
}
window.addEventListener("hashchange", shortcutView);
function clearAtlas() {
  atlasZone = "";
  zoneSelections.clear();
  $("tzinfo").textContent = "";
}
function zoneOffsetAt(ms, zone) {
  const formatter = new Intl.DateTimeFormat("en-GB", {timeZone:zone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23"});
  const v = Object.fromEntries(formatter.formatToParts(ms).map(a=>[a.type,a.value]));
  return Date.UTC(+v.year,+v.month-1,+v.day,+v.hour,+v.minute,+v.second)-ms;
}
function offsetLabel(ms) {
  const s=Math.abs(ms)/1000, p=n=>String(n).padStart(2,"0");
  return (ms<0?"-":"+")+p(Math.floor(s/3600))+":"+p(Math.floor(s/60)%60)+(s%60?":"+p(s%60):"");
}
function timezoneChoices(d,t,zone) {
  const wall=Math.round((jd(d,t,"+00:00")-2440587.5)*86400)*1000;
  const offsets=[...new Set([-48,-24,-12,0,12,24,48].map(h=>zoneOffsetAt(wall+h*3600000,zone)))];
  return offsets.filter(n=>zoneOffsetAt(wall-n,zone)===n).sort((a,b)=>b-a).map(offsetLabel);
}
function timezoneAt(d,t,zone) {
  const choices=timezoneChoices(d,t,zone);
  if(!choices.length) throw Error("Atlanan yerel saat; geçerli bir saat seçin.");
  if(choices.length!==1) throw Error("Çakışan yerel saat; UTC seçenekleri: "+choices.join(" / "));
  return choices[0];
}
const zoneSelections = new Map();
function rectLocal(j, zone, fixedOffset) {
  const ms=Math.round((j-2440587.5)*86400)*1000;
  const offset=zone?zoneOffsetAt(ms,zone):Math.round(fixedOffset*86400)*1000;
  return stampUTC(j+offset/86400000)+" UTC"+offsetLabel(offset);
}
function restoreAtlasZone(zone, q, transit=true) {
  if (!zone || typeof zone !== "string") return false;
  try {
    const entries = [["date",q.date,q.time,q.zone]];
    if(transit) entries.push(["transit",q.transit,q.tt,q.tz]);
    for(const [key,d,t,offset] of entries) {
      if(!timezoneChoices(d,t,zone).includes(offset)) return false;
    }
    atlasZone=zone;
    for(const [key,d,t,offset] of entries) zoneSelections.set(JSON.stringify([zone,key,d,t]),offset);
    return true;
  } catch { return false; }
}
function updateZone() {
  if (!atlasZone) return true;
  const info=$("tzinfo");
  info.textContent=atlasZone+" · Otomatik UTC";
  let valid=true;
  for(const [date,time,offset,label] of [["date","time","zone","Doğum"],["transit","tt","tz","Transit"]]) {
    try {
      const key=JSON.stringify([atlasZone,date,fields[date].value,fields[time].value]);
      const choices=timezoneChoices(fields[date].value,fields[time].value,atlasZone);
      const selected=choices.length===1?choices[0]:zoneSelections.get(key);
      const line=document.createElement("div");
      line.textContent=label+": "; info.appendChild(line);
      if(!choices.length) {line.append("Atlanan yerel saat; başka saat seçin.");valid=false;continue;}
      if(choices.includes(selected)) {fields[offset].value=selected;line.append("UTC"+selected);}
      else {line.append("Çift yaşanan saat; UTC seçin. ");valid=false;}
      if(choices.length>1) for(const choice of choices) {
        const button=document.createElement("button");button.type="button";button.textContent="UTC"+choice;
        button.setAttribute("aria-pressed",String(choice===selected));
        button.onclick=()=>{zoneSelections.set(key,choice);updateZone();f.oninput();};line.appendChild(button);
      }
    } catch(e) {info.append(" · "+label+": "+e.message);valid=false;}
  }
  return valid;
}
for (let k of ["place", "zone", "tz", "lat", "lon"])
  fields[k].addEventListener("input", clearAtlas);
for (let k of ["date", "time", "transit", "tt"])
  fields[k].addEventListener("change", updateZone);
$("atlas").onclick = async () => {
  let { default: list } = await Promise.resolve().then(() => (init_atlas(), atlas_exports));
  show(
    "Şehir ve saat dilimi",
    '<input id=locSearch placeholder="Şehir, ülke veya IANA saat dilimi"><p><small>' + list.length + " kayıt · UTC doğum / transit · city-timezones · Yer merkezini ve tarihsel UTC farkını kontrol edin. UTC alanına elle yazarsanız otomatik seçim kapanır.</small></p><div id=locList></div>"
  );
  let norm = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").trim();
  function offsets(zone) {
    try {
      return " · UTC " + timezoneAt(fields.date.value, fields.time.value, zone) + " / " + timezoneAt(fields.transit.value, fields.tt.value, zone);
    } catch {
      return " · UTC kontrolü gerekli";
    }
  }
  function search() {
    let q = norm($("locSearch").value), matches = list.filter((a2) => norm([...a2.slice(0, 3), a2[5]].join(" ")).includes(q)).sort(
      (a2, b) => Number(norm(b[0]) === q) - Number(norm(a2[0]) === q) || Number(norm(b[0]).startsWith(q)) - Number(norm(a2[0]).startsWith(q)) || Number(b[1] === "TR") - Number(a2[1] === "TR")
    ).slice(0, 40);
    html(
      "locList",
      matches.length ? matches.map(
        ([n2, c, r2, x, y, z], i2) => '<button data-place="' + i2 + '">' + esc(
          n2 + " · " + r2 + " / " + c + " · " + z + " · " + x + ", " + y + offsets(z)
        ) + "</button>"
      ).join("") : "Kayıt yok. Koordinatları elle girebilirsiniz."
    );
    $("locList").querySelectorAll("button").forEach(
      (b) => b.onclick = () => {
        let [n2, c, r2, x, y, z] = matches[b.dataset.place];
        fields.place.value = n2 + ", " + c;
        fields.lat.value = x;
        fields.lon.value = y;
        atlasZone = z;
        updateZone();
        close();
        f.oninput();
      }
    );
  }
  $("locSearch").oninput = search;
  search();
  $("locSearch").focus();
};
function bindBackup() {
  $("backup").onclick = () => download(
    "AstroNova-arsiv.json",
    JSON.stringify({
      format: "AstroNova1",
      profiles: cases.map((c) => ({ name: c.name, p: c.p, refs: c.refs, threshold: c.threshold, eventStep: c.eventStep }))
    })
  );
  $("restoreFile").onclick = () => $("readbackup").click();
  $("readbackup").onchange = async (e3) => {
    try {
      let file = e3.target.files[0];
      if (!file || file.size > 2e6) throw Error();
      let a2 = JSON.parse(await file.text());
      if (a2.format !== "AstroNova1" || !Array.isArray(a2.profiles) || a2.profiles.length > 1e3)
        throw Error();
      let rows = a2.profiles.map((v) => {
        if (typeof v.name !== "string" || v.name.length > 160) throw Error();
        let q = {};
        for (let k of Object.keys(p)) {
          let x = k === "birthTimeStatus" ? birthTimeStatus(v.p[k]) : v.p[k];
          if (typeof x !== "string" || x.length > 160 || ["engine", "h", "node", "z"].includes(k) && ![...fields[k].options].some((o2) => o2.value === x))
            throw Error();
          q[k] = x;
        }
        if (!(Math.abs(+q.lat) < 90 && Math.abs(+q.lon) <= 180)) throw Error();
        jd(q.date, q.time, q.zone);
        jd(q.transit, q.tt, q.tz);
        return {
          ...snap(),
          p: q,
          name: v.name,
          threshold: [0.01, 0.1, 1, 10, 30, 60].includes(v.threshold) ? v.threshold : 60,
          eventStep: [8, 24, 48, 96].includes(v.eventStep) ? v.eventStep : 8,
          filterMode: 0,
          refs: range(4).map((k) => Object.fromEntries(Object.entries(v.refs?.[k] || {}).map(([key2, value]) => {
            if (!range(31).map(String).includes(key2) || !Number.isFinite(value) || value < 0 || value >= 360) throw Error();
            return [key2, value];
          }))),
          mode: 0,
          group: 0,
          tab: 0
        };
      });
      if (!confirm(rows.length + " profil eklensin mi? Mevcut kayıtlar korunur."))
        return;
      cases.unshift(...rows);
      if (persist()) {
        if (stacked()) render();
        study();
        msg(rows.length + " profil eklendi.");
      } else cases.splice(0, rows.length);
    } catch {
      msg("Geçerli bir Astro Nova profil yedeği seçin.");
    }
  };
}
