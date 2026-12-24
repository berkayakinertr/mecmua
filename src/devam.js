// ===== Kaldığın yerden devam et + kısa çalışma günlüğü =====
// Son etkileşim zamanı isteğe bağlı "son" alanında tutulur (kitap, belge, görev); yoksa başlama/eklenme/plan tarihi kullanılır.
// Kısa notlar görevin isteğe bağlı gunluk[] dizisine {tarih, metin} olarak eklenir.
const DV_IK={kitap:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>`,
  belge:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>`,
  gorev:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>`};
let dvL=[];
function devamAdaylari(){const L=[];const bagli=new Set();
  (S.kitaplar||[]).filter(k=>k.durum==="okunuyor").forEach(k=>{if(k.belge)bagli.add(k.belge);const b=k.belge&&bBy(k.belge);
    const s=k.sayfa?`s. ${k.kalan||0}/${k.sayfa}`:b&&b.kalinan?`s. ${b.kalinan}${b.sayfaSay?"/"+b.sayfaSay:""}`:"Okunuyor";
    L.push({tip:"kitap",t:k.ad,m:[k.yazar,s].filter(Boolean).join(" · "),pct:k.sayfa?(k.kalan||0)/k.sayfa:null,ts:[k.son,b&&b.son,k.baslama].filter(Boolean).sort().pop()||"",
      git:()=>{if(b)go("oku-"+b.id);else{okTab="kitap";okQ=k.ad;go("is-"+(k.is||(okumaIsi()||{}).id||"plan"))}}})});
  (S.belgeler||[]).filter(b=>(b.kalinan||0)>0&&b.durum!=="bitti"&&!bagli.has(b.id)).forEach(b=>L.push({tip:"belge",t:b.ad,m:[b.tur,`s. ${b.kalinan}${b.sayfaSay?"/"+b.sayfaSay:""}`].filter(Boolean).join(" · "),pct:b.sayfaSay?b.kalinan/b.sayfaSay:null,ts:b.son||b.eklenme||"",git:()=>go("oku-"+b.id)}));
  (S.gorevler||[]).filter(g=>!g.done&&g.durum==="devam").forEach(g=>{const w=isBy(g.is)||{};const A=g.alt||[];const c=calisilan(g);
    L.push({tip:"gorev",t:g.ad,m:[w.ad,A.length?`${altDone(g)}/${A.length}`:"",c?`${c} dk çalışıldı`:""].filter(Boolean).join(" · "),pct:A.length?altDone(g)/A.length:null,renk:col(w),ts:g.son||g.tarih||"",git:()=>go("gorev-"+g.id)})});
  return L.sort((a,b)=>a.ts<b.ts?1:a.ts>b.ts?-1:0)}
function dvSatir(o,i,ana){return `<button type="button" class="dv-o${ana?" ana":""}" data-dv="${i}" aria-label="Devam et: ${esc(o.t)}">
  <span class="dv-ik ${o.tip}"${o.renk?` style="--c:${o.renk}"`:""}>${DV_IK[o.tip]}</span>
  <span class="dv-t"><b>${esc(o.t)}</b><small>${esc(o.m)}</small></span>
  ${o.pct!=null?`<span class="dv-bar" aria-hidden="true"><i style="width:${Math.round(Math.min(1,Math.max(0,o.pct))*100)}%"></i></span>`:""}
  <span class="dv-git" aria-hidden="true">${ana?"Devam et":""}<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg></span></button>`}
function devamSerit(){dvL=devamAdaylari();if(!dvL.length)return "";const [a,...r]=dvL;
  return `<div class="devam" role="region" aria-label="Kaldığın yerden devam et">${dvSatir(a,0,true)}${r.length?`<details class="dv-d"><summary>${r.length} öğe daha yarıda</summary>${r.slice(0,5).map((o,i)=>dvSatir(o,i+1,false)).join("")}</details>`:""}</div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-dv]");if(!b)return;const o=dvL[+b.dataset.dv];if(o)o.git()});

// --- Tamamlama bildirimi: Geri al + Kısa not düş
// geriAl: işlemi geri alan fonksiyon (yoksa düğme çıkmaz)
function toastIs(metin,g,geriAl){let e=$("toast");if(!e){e=document.createElement("div");e.id="toast";e.className="toast";e.setAttribute("role","status");document.body.appendChild(e)}
  clearTimeout(e._t);e.classList.add("act");e.hidden=false;
  e.innerHTML=`<div class="ts-r"><span class="ts-m">${esc(metin)}</span>${geriAl?`<button type="button" class="ts-b" data-ts="geri">Geri al</button>`:""}${g?`<button type="button" class="ts-b" data-ts="not">Kısa not düş</button>`:""}</div>`;
  e._geri=geriAl||null;e._g=g?g.id:null;
  const kapat=()=>{e.hidden=true;e.classList.remove("act");e.innerHTML=""};e._kapat=kapat;
  const zaman=()=>{clearTimeout(e._t);e._t=setTimeout(()=>{if(!e.querySelector(".ts-not"))kapat()},7000)};zaman();
  e.onmouseenter=()=>clearTimeout(e._t);e.onmouseleave=zaman;e.onfocusin=()=>clearTimeout(e._t);e.onfocusout=ev=>{if(!e.contains(ev.relatedTarget))zaman()}}
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-ts]");if(!b)return;const e=$("toast");if(!e)return;
  if(b.dataset.ts==="geri"){const f=e._geri;e._kapat();if(f){f();save();render();toast("Geri alındı")}return}
  if(b.dataset.ts==="not"){const g=gBy(e._g);if(!g)return;clearTimeout(e._t);
    e.innerHTML=`<form class="ts-not" data-g="${g.id}"><label class="sr" for="ts-i">Kısa not: ${esc(g.ad)}</label><input id="ts-i" maxlength="240" autocomplete="off" placeholder="Bugün ne öğrendin, nerede kaldın?"><button class="ts-b ana">Kaydet</button><button type="button" class="ts-b" data-ts="vaz" aria-label="Vazgeç">Vazgeç</button></form>`;
    $("ts-i").focus();return}
  if(b.dataset.ts==="vaz")e._kapat()});
document.addEventListener("submit",ev=>{const f=ev.target.closest(".ts-not");if(!f)return;ev.preventDefault();const g=gBy(f.dataset.g);const m=$("ts-i").value.trim();
  const e=$("toast");if(!m){$("ts-i").focus();return}if(g){(g.gunluk=g.gunluk||[]).push({tarih:nowISO(),metin:m});g.son=nowISO();save();render()}
  e._kapat();toast("Not kaydedildi · Arşiv'de görevin altında")},true);
document.addEventListener("keydown",ev=>{if(ev.key!=="Escape")return;const e=$("toast");if(e&&!e.hidden&&e.contains(document.activeElement)){ev.stopImmediatePropagation();e._kapat&&e._kapat()}},true);
// Tamamlama akışları için kısayol: durumu değiştir, bildirimi göster, geri alınabilir yap
function tamamla(g,v,metin){const once={durum:g.durum||"yapilacak",done:!!g.done,bitis:g.bitis||"",alt:(g.alt||[]).map(a=>a.done)};
  setDurum(g,v);g.son=nowISO();save();render();
  toastIs(metin||"Tamamlandı · Arşiv'e geçti",g,()=>{g.durum=once.durum;g.done=once.done;g.bitis=once.bitis;(g.alt||[]).forEach((a,i)=>a.done=once.alt[i])})}
// Arşiv'de görevin altındaki günlük satırları
function gunlukSatir(g){const N=g.gunluk||[];if(!N.length)return "";
  return `<div class="arc-not">${N.map(n=>`<p><span>${esc(n.metin)}</span><small>${esc(fmtS(n.tarih.slice(0,10)))}${n.tarih.length>10?" · "+esc(n.tarih.slice(11,16)):""}</small></p>`).join("")}</div>`}
