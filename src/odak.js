// ===== Çalışma zamanlayıcısı ve odak modu =====
// Durum yalnız bu cihazda tutulur (OK anahtarı); sayfa yenilense de sayaç kaldığı yerden sürer.
// Kaydedilen çalışma görevin isteğe bağlı oturumlar[] dizisine yazılır: {bas, bit, dk, mod}.
const OK="mecmua-odak",ODK=[["25","25 dk"],["45","45 dk"],["60","60 dk"],["kron","Kronometre"]];
let OD=null,odTik=null,odBitir=false,odUyardi=false;
try{OD=JSON.parse(ls.get(OK)||"null")}catch(e){OD=null}
const odSakla=()=>{if(OD)ls.set(OK,JSON.stringify(OD));else ls.del(OK)};
const odGecen=()=>OD?OD.gecen+(OD.calis?Date.now()-OD.calis:0):0;
const odSure=()=>OD&&OD.mod!=="kron"?(+OD.mod)*60000:0;
function odSaat(ms){ms=Math.max(0,ms);const s=Math.round(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+pad(m):pad(m))+":"+pad(x)}
const odGoster=()=>OD.mod==="kron"?odGecen():odSure()-odGecen();
function calisilan(g){return (g.oturumlar||[]).reduce((t,o)=>t+(o.dk||0),0)}
const odIkon=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>`;
// Görev satırındaki düğme (yalnız Bugün ve İş sayfalarında, bitmemiş görevlerde)
function odDugme(g){if(g.done||!["bugun","is"].includes(route))return "";const on=OD&&OD.id===g.id;
  return `<button type="button" class="it-play${on?" on":""}" data-od="ac" data-id="${g.id}" aria-label="${on?"Çalışmaya dön":"Çalışmaya başla"}: ${esc(g.ad)}" title="${on?"Çalışmaya dön":"Çalışmaya başla"}">${on&&OD.calis?`<span class="it-play-t" data-odt>${odSaat(odGoster())}</span>`:odIkon}</button>`}

function odAc(id){const g=gBy(id);if(!g)return;
  if(OD&&OD.id!==id&&odGecen()>=1000){odGoster2();toast("Önce şu anki çalışmayı bitir ya da vazgeç.");return}
  if(!OD||OD.id!==id){OD={id,mod:ls.get(OK+"-mod")||"25",gecen:0,calis:0,bas:""};odUyardi=false}
  OD.acik=true;odSakla();odBitir=false;odCiz();odDongu()}
function odGoster2(){if(!OD)return;OD.acik=true;odSakla();odCiz();odDongu()}
function odKucult(){if(!OD)return;OD.acik=false;odSakla();odCiz();render()}
function odVazgec(){OD=null;odSakla();odBitir=false;odCiz();render();toast("Çalışma kaydedilmeden kapatıldı.")}
function odBaslat(){if(!OD)return;if(OD.calis){OD.gecen+=Date.now()-OD.calis;OD.calis=0}else{if(OD.mod!=="kron"&&odGecen()>=odSure())return;OD.calis=Date.now();if(!OD.bas)OD.bas=nowISO()}
  odSakla();odCiz();odDongu()}
function odSifirla(){if(!OD)return;Object.assign(OD,{gecen:0,calis:0,bas:""});odUyardi=false;odBitir=false;odSakla();odCiz()}
function odMod(m){if(!OD||odGecen()>0)return;OD.mod=m;ls.set(OK+"-mod",m);odSakla();odCiz()}
function odKaydet(tamam){if(!OD)return;const g=gBy(OD.id);const dk=Math.round(odGecen()/60000);let geri=null;
  if(g){const once={durum:g.durum||"yapilacak",done:!!g.done,bitis:g.bitis||"",alt:(g.alt||[]).map(a=>a.done),n:(g.oturumlar||[]).length};
    if(dk>0){(g.oturumlar=g.oturumlar||[]).push({bas:OD.bas||nowISO(),bit:nowISO(),dk,mod:OD.mod});if(!g.done&&g.durum==="yapilacak")g.durum="devam"}
    g.son=nowISO();if(tamam&&!g.done)setDurum(g,"bitti");save();
    if(dk>0||tamam)geri=()=>{g.durum=once.durum;g.done=once.done;g.bitis=once.bitis;(g.alt||[]).forEach((a,i)=>a.done=once.alt[i]);if(g.oturumlar)g.oturumlar.length=once.n}}
  OD=null;odSakla();odBitir=false;odCiz();render();
  const m=(dk>0?`${dk} dk kaydedildi`:"1 dakikadan kısa çalışma kaydedilmedi")+(tamam?" · Tamamlandı, Arşiv'e geçti":"");
  if(g)toastIs(m,g,geri);else toast(m)}
function odSes(){try{const C=window.AudioContext||window.webkitAudioContext;const c=new C();[0,.35].forEach(t=>{const o=c.createOscillator(),v=c.createGain();o.frequency.value=660;v.gain.setValueAtTime(.0001,c.currentTime+t);v.gain.exponentialRampToValueAtTime(.2,c.currentTime+t+.02);v.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t+.3);o.connect(v).connect(c.destination);o.start(c.currentTime+t);o.stop(c.currentTime+t+.32)})}catch(e){}
  try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}

// Her saniye: sayaç yazıları, halka, başlık
function odDongu(){clearInterval(odTik);if(!OD)return;odTazele();odTik=setInterval(odTazele,500)}
function odTazele(){if(!OD){clearInterval(odTik);document.title="Mecmûa";return}
  if(!(user&&member&&known))return;
  if(!gBy(OD.id)){OD=null;odSakla();odCiz();return}
  if(OD.mod!=="kron"&&OD.calis&&odGecen()>=odSure()){OD.gecen=odSure();OD.calis=0;odSakla();if(!odUyardi){odUyardi=true;odSes();toast("Süre doldu. İstersen kaydet ya da devam et.")}odCiz();return}
  const t=odSaat(odGoster());document.querySelectorAll("[data-odt]").forEach(e=>e.textContent=t);
  const r=document.querySelector(".od-ring-v");if(r){const p=OD.mod==="kron"?(odGecen()%3600000)/3600000:Math.min(1,odGecen()/odSure());r.style.strokeDashoffset=String(1-p)}
  document.title=OD.calis?`${t} · Mecmûa`:"Mecmûa";
  const pl=$("odak-pill");if(pl)pl.classList.toggle("dur",!OD.calis)}

// Katman ve üst menüdeki hap
function odCiz(){let L=$("odak");const pl=$("odak-pill");
  if(!(user&&member&&known)){if(pl)pl.hidden=true;if(L)L.hidden=true;document.body.classList.remove("odak-on");return}
  if(pl){pl.hidden=!OD||OD.acik;if(OD){pl.setAttribute("aria-label",`Çalışmaya dön: ${(gBy(OD.id)||{}).ad||""}`)}}
  if(!OD||!OD.acik){if(L)L.hidden=true;document.body.classList.remove("odak-on");if(!OD)document.title="Mecmûa";return}
  const g=gBy(OD.id);if(!g)return;const w=isBy(g.is)||{};const A=g.alt||[];const bas=odGecen()>0||!!OD.calis;const bitti=OD.mod!=="kron"&&odGecen()>=odSure();
  if(!L){L=document.createElement("div");L.id="odak";L.className="odak";L.setAttribute("role","dialog");L.setAttribute("aria-modal","true");L.setAttribute("aria-labelledby","od-t");document.body.appendChild(L)}
  const odBefore=document.activeElement&&L.contains(document.activeElement)?document.activeElement.dataset.od:null;
  const dk=Math.round(odGecen()/60000),onc=calisilan(g);
  L.innerHTML=`<div class="od-top"><button type="button" class="btn quiet" data-od="kucult" aria-label="Küçült; sayaç üst menüde sürer">Küçült</button></div>
  <div class="od-in">
   <div class="od-is"><span class="dot" style="--c:${col(w)}"></span>${esc(w.ad||"")}</div>
   <h2 id="od-t" class="od-h">${esc(g.ad)}</h2>
   ${g.min||onc?`<p class="od-meta">${[g.min?`Plan: ${g.min} dk`:"",onc?`Bugüne kadar çalışılan: ${onc} dk`:""].filter(Boolean).join(" · ")}</p>`:""}
   <div class="od-mod" role="group" aria-label="Süre">${ODK.map(([k,t])=>`<button type="button" class="od-ch" data-od="mod" data-m="${k}" aria-pressed="${OD.mod===k}" ${bas&&OD.mod!==k?"disabled":""}>${t}</button>`).join("")}</div>
   <div class="od-ring${OD.calis?" on":""}${bitti?" son":""}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="od-ring-b" cx="60" cy="60" r="54" pathLength="1"/><circle class="od-ring-v" cx="60" cy="60" r="54" pathLength="1" style="stroke:${col(w)}"/></svg>
    <div class="od-saat"><span data-odt role="timer" aria-live="off">${odSaat(odGoster())}</span><small>${bitti?"Süre doldu":OD.mod==="kron"?"Kronometre":OD.calis?"Kalan süre":bas?"Duraklatıldı":"Hazır"}</small></div></div>
   ${odBitir?`<div class="od-kay"><p><b>${dk>0?dk+" dakika":"1 dakikadan kısa"}</b> ${dk>0?"bu göreve kaydedilecek.":"çalışma kaydedilmez."}</p>
     <div class="od-btns"><button type="button" class="btn main" data-od="kaydet" data-t="1">Kaydet ve görevi tamamla</button><button type="button" class="btn" data-od="kaydet">Kaydet, görev sürsün</button><button type="button" class="btn quiet" data-od="geri">Vazgeç</button></div></div>`
   :`<div class="od-btns"><button type="button" class="btn main od-bas" data-od="bas" ${bitti?"disabled":""}>${OD.calis?"Duraklat":bas?"Devam et":"Başlat"}</button><button type="button" class="btn" data-od="sifirla" ${bas?"":"disabled"}>Sıfırla</button><button type="button" class="btn" data-od="bitir" ${bas?"":"disabled"}>Bitir ve kaydet</button></div>`}
   ${A.length?`<div class="od-alt"><h3>Alt çalışmalar <small>${altDone(g)}/${A.length}</small></h3><ul>${A.map((a,i)=>`<li class="${a.done?"done":""}"><label class="ck sm" style="--c:${col(w)}"><input type="checkbox" data-alt="${g.id}|${i}" ${a.done?"checked":""}><span></span></label><span>${esc(a.t)}</span></li>`).join("")}</ul></div>`:""}
   ${!bas?`<button type="button" class="od-vaz" data-od="vazgec">Çalışmayı kapat</button>`:`<button type="button" class="od-vaz" data-od="vazgec">Kaydetmeden kapat</button>`}
  </div>`;
  L.hidden=false;document.body.classList.add("odak-on");
  const f=(odBefore&&L.querySelector(`[data-od="${odBefore}"]:not([disabled])`))||L.querySelector(odBitir?'[data-od="kaydet"]':".od-bas:not([disabled])")||L.querySelector('[data-od="kucult"]');if(f)f.focus();
  odTazele()}

document.addEventListener("click",e=>{const b=e.target.closest("[data-od]");if(!b||b.disabled)return;const k=b.dataset.od;
  if(k==="ac")odAc(b.dataset.id);else if(k==="kucult")odKucult();else if(k==="don")odGoster2();else if(k==="bas")odBaslat();else if(k==="sifirla")odSifirla();
  else if(k==="mod")odMod(b.dataset.m);else if(k==="bitir"){if(OD.calis){OD.gecen+=Date.now()-OD.calis;OD.calis=0;odSakla()}odBitir=true;odCiz()}
  else if(k==="geri"){odBitir=false;odCiz()}else if(k==="kaydet")odKaydet(!!b.dataset.t);else if(k==="vazgec"){if(odGecen()<1000||b.dataset.ok)odVazgec();else{b.dataset.ok="1";b.textContent="Kaydetmeden kapatmak için tekrar bas"}}});
document.addEventListener("keydown",e=>{if(!OD||!OD.acik)return;
  if(e.key==="Escape"){e.stopPropagation();if(odBitir){odBitir=false;odCiz()}else odKucult();return}
  if(e.key===" "&&!e.target.closest("input,textarea,button")){e.preventDefault();odBaslat()}
  if(e.key==="Tab"){const L=$("odak");const F=[...L.querySelectorAll("button:not([disabled]),input")];if(!F.length)return;const i=F.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&i===F.length-1){e.preventDefault();F[0].focus()}}},true);
// Alt çalışma işaretlenince katmanı yenile (görev kaydını mevcut işleyici yapar)
document.addEventListener("change",e=>{if(OD&&OD.acik&&e.target.closest("#odak"))setTimeout(odCiz)});
addEventListener("storage",e=>{if(e.key===OK){try{OD=JSON.parse(e.newValue||"null")}catch(x){OD=null}if(OD)OD.acik=false;odCiz();odDongu()}});
setTimeout(()=>{if(OD)odDongu()});
