// ===== Takvim ve Bakış: Hafta | Ay | Yıl ölçekleri =====
let tkO="hafta",tkAy="",tkYil=0,bkO="hafta",bkAy="",bkYil=0;
const ayBas=d=>d.slice(0,7)+"-01";
const aySon=d=>{const x=P(ayBas(d));return iso(new Date(x.getFullYear(),x.getMonth()+1,0))};
const ayKay=(d,n)=>{const x=P(ayBas(d));return iso(new Date(x.getFullYear(),x.getMonth()+n,1))};
const MON3=MON.map(m=>m.slice(0,3));
function olcekSec(k,v){return `<div class="seg olc" role="group" aria-label="Ölçek">${[["hafta","Hafta"],["ay","Ay"],["yil","Yıl"]].map(([a,t])=>`<button type="button" data-olc="${k}|${a}" aria-pressed="${v===a}">${t}</button>`).join("")}</div>`}
// Bir günün görevleri (Mecmûa + sahipte Arapça)
function gunOge(d){const L=S.gorevler.filter(g=>g.tarih===d).map(g=>{const w=isBy(g.is)||{};return{ad:g.ad,c:col(w),done:!!g.done}});
  const arW=isBy("arapca");if(arW&&arW.durum!=="bitti")arapcaGun(d).forEach(x=>L.push({ad:x.t,c:col(arW),done:!!x.done}));return L}
// Seviye 0–4: planlanan görev sayısına göre (takvim) ya da tamamlanan + çalışma süresine göre (bakış)
const sev=n=>n<=0?0:n===1?1:n<=3?2:n<=5?3:4;

// ---------- Takvim · Ay
function vTakvimAy(){const t=today();if(!tkAy)tkAy=ayBas(t);const a=tkAy,z=aySon(a);let d=monday(a);const son=addD(monday(z),6);let h="";
  while(d<=son){const L=gunOge(d);const dis=d.slice(0,7)!==a.slice(0,7);const ac=L.filter(x=>!x.done).length;
    h+=`<button type="button" class="ay-h${dis?" dis":""}${d===t?" today":""}${d<t?" past":""}" data-act="aygun" data-d="${d}" aria-label="${esc(fmt(d))}: ${L.length?`${L.length} görev${ac?`, ${ac} açık`:""}`:"görev yok"}">
      <span class="ay-n">${P(d).getDate()}</span>${L.slice(0,3).map(x=>`<span class="ay-g${x.done?" ok":""}" style="--c:${x.c}">${esc(x.ad)}</span>`).join("")}${L.length>3?`<span class="ay-p">+${L.length-3}</span>`:""}</button>`;d=addD(d,1)}
  return band("takvim",`${MON[P(a).getMonth()]} ${P(a).getFullYear()} · ayın görevleri`)+`<div class="wrap wide"><div class="wk-nav"><button type="button" class="btn" data-act="tkay" data-n="-1" aria-label="Önceki ay">‹</button><b>${MON[P(a).getMonth()]} ${P(a).getFullYear()}</b><button type="button" class="btn" data-act="tkay" data-n="1" aria-label="Sonraki ay">›</button>${a!==ayBas(t)?`<button type="button" class="btn quiet" data-act="tkay" data-n="0">Bu ay</button>`:""}${olcekSec("tk",tkO)}</div>
   <div class="ay" role="grid" aria-label="${MON[P(a).getMonth()]} takvimi"><div class="ay-wd" aria-hidden="true">${["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].map(x=>`<span>${x}</span>`).join("")}</div><div class="ay-g7">${h}</div></div></div>`}
// Bir günün penceresi
function gunAc(d){closeAdd();const G=S.gorevler.filter(g=>g.tarih===d);const arW=isBy("arapca");const A=arW&&arW.durum!=="bitti"?arapcaGun(d):[];
  const x=document.createElement("div");x.className="dlg";x.id="dlg";x.dataset.gun=d;
  x.innerHTML=`<div class="dlg-c gun-d" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><div class="row" style="justify-content:space-between;align-items:baseline"><h2 id="dlg-t">${esc(fmt(d))}</h2><small class="muted">${esc(rel(d))}</small></div>
   ${G.length||A.length?`<ul class="list">${G.map(g=>gRow(g,{is:1})).join("")}</ul>${A.length?`<div class="grp"><div class="grp-h"><span class="dot" style="--c:${col(arW)}"></span>Arapça</div>${extRows(A)}</div>`:""}`:`<div class="empty">Bu gün için görev yok.</div>`}
   <div class="row end"><button type="button" class="btn quiet" data-x>Kapat</button><button type="button" class="btn main" data-act="ekle" data-tarih="${d}">+ Plan ekle</button></div></div>`;
  document.body.appendChild(x);x.addEventListener("click",e=>{if(e.target===x||e.target.closest("[data-x]"))closeAdd()});const f=x.querySelector("[data-x]");if(f)f.focus()}
document.addEventListener("change",e=>{const g=e.target.closest(".dlg[data-gun]");if(g)setTimeout(()=>{if($("dlg")&&$("dlg").dataset.gun===g.dataset.gun)gunAc(g.dataset.gun)},50)});

// ---------- Takvim · Yıl
function miniAy(y,m,deger,tikla){const a=iso(new Date(y,m,1)),z=aySon(a);let d=monday(a);const son=addD(monday(z),6);const t=today();let h="";
  while(d<=son){const dis=d.slice(0,7)!==a.slice(0,7);const v=dis?null:deger(d);h+=dis?`<span class="ma-d bos"></span>`:`<span class="ma-d lv${v.lv}${d===t?" today":""}" title="${esc(fmtS(d))}: ${esc(v.t)}">${P(d).getDate()}</span>`;d=addD(d,1)}
  return `<div class="ma">${tikla?`<button type="button" class="ma-h" data-act="${tikla}" data-m="${a}">${MON[m]}</button>`:`<div class="ma-h">${MON[m]}</div>`}<div class="ma-g">${h}</div></div>`}
function vTakvimYil(){const t=today();if(!tkYil)tkYil=P(t).getFullYear();const y=tkYil;let top=0;
  const deger=d=>{const n=gunOge(d).length;top+=n;return{lv:sev(n),t:n?`${n} görev`:"görev yok"}};
  const aylar=[...Array(12)].map((_,m)=>miniAy(y,m,deger,"tkaysec")).join("");
  return band("takvim",`${y} · ${top} görev planlandı`)+`<div class="wrap wide"><div class="wk-nav"><button type="button" class="btn" data-act="tkyil" data-n="-1" aria-label="Önceki yıl">‹</button><b>${y}</b><button type="button" class="btn" data-act="tkyil" data-n="1" aria-label="Sonraki yıl">›</button>${y!==P(t).getFullYear()?`<button type="button" class="btn quiet" data-act="tkyil" data-n="0">Bu yıl</button>`:""}${olcekSec("tk",tkO)}</div>
   <div class="yil">${aylar}</div><p class="hm-lj" aria-hidden="true">Az ${[0,1,2,3,4].map(i=>`<span class="ma-d lv${i}"></span>`).join("")} Çok</p><p class="hm-ip">Bir ayın adına dokununca o ayın görünümü açılır.</p></div>`}

// ---------- Bakış: ortak hesaplar
// Çalışma süresi: oturum kayıtları (odak modu) + oturumu olmayan tamamlanmış görevlerin planlanan süresi
function bakisVeri(a,z){const R={};let dk=0,dn=0;const gun={};
  S.gorevler.forEach(g=>{const w=g.is;R[w]=R[w]||{n:0,d:0,m:0};if(g.tarih>=a&&g.tarih<=z)R[w].n++;
    const O=(g.oturumlar||[]).filter(o=>{const b=(o.bit||o.bas||"").slice(0,10);return b>=a&&b<=z});
    O.forEach(o=>{const b=(o.bit||o.bas).slice(0,10);dk+=o.dk||0;R[w].m+=o.dk||0;(gun[b]=gun[b]||{d:0,m:0}).m+=o.dk||0});
    const bg=bitGun(g);if(g.done&&bg>=a&&bg<=z){dn++;R[w].d++;(gun[bg]=gun[bg]||{d:0,m:0}).d++;if(!(g.oturumlar||[]).length){dk+=+g.min||0;R[w].m+=+g.min||0;gun[bg].m+=+g.min||0}}});
  const p=typeof arapca==="function"&&arapca();if(p&&isBy("arapca")){R.arapca=R.arapca||{n:0,d:0,m:0};p.days.filter(D=>D.date>=a&&D.date<=z).forEach(D=>arapcaGun(D.date).forEach(x=>{R.arapca.n++;if(x.done){R.arapca.d++;dn++;(gun[D.date]=gun[D.date]||{d:0,m:0}).d++}}))}
  const isler=Object.entries(R).map(([id,v])=>({w:isBy(id)||{id,ad:"Silinmiş iş",renk:"gri"},...v})).filter(r=>r.n||r.d||r.m).sort((x,y)=>y.d-x.d||y.m-x.m);
  const pl=isler.reduce((s,r)=>s+r.n,0);return{dk,dn,pl,isler,gun,top:isler.find(r=>r.d)}}
const hmBilgi=(d,v)=>`${P(d).getDate()} ${MON[P(d).getMonth()]} · ${v&&v.d?`${v.d} görev`:"görev yok"}${v&&v.m?` · ${fmtMin(v.m)}`:""}`;
const gunSev=v=>!v?0:sev(v.d+Math.floor((v.m||0)/30));
function bakisMinis(V,sure){return `<div class="minis"><div class="mini"><span>${sure}</span><b>${esc(fmtMin(V.dk))}</b></div><div class="mini"><span>Tamamlanan görev</span><b>${V.dn}${V.pl?`<small>/${V.pl}</small>`:""}</b></div><div class="mini"><span>En aktif iş</span><b>${V.top?`<span class="dot" style="--c:${col(V.top.w)}"></span> ${esc(V.top.w.ad)}`:"–"}</b></div></div>`}
function isBarlar(V,baslik){if(!V.isler.length)return `<div class="card"><h2>${baslik}</h2><div class="empty">Bu dönemde görev yok.</div></div>`;
  return `<div class="card"><h2>${baslik}</h2><div class="ib">${V.isler.map(r=>`<div class="ib-r"><a href="#is-${esc(r.w.id)}"><span class="dot" style="--c:${col(r.w)}"></span>${esc(r.w.ad)}</a><div class="prog" style="--c:${col(r.w)}" role="img" aria-label="${r.d}/${r.n||r.d} tamamlandı"><i style="width:${(r.n?Math.min(1,r.d/r.n):r.d?1:0)*100}%"></i></div><span class="n">${r.d}/${r.n||r.d}</span><span class="n">${esc(fmtMin(r.m))}</span></div>`).join("")}</div></div>`}

// ---------- Bakış · Ay
function vBakisAy(){const t=today();if(!bkAy)bkAy=ayBas(t);const a=bkAy,z=aySon(a);const V=bakisVeri(a,z);
  const gn=P(z).getDate();const ser=[...Array(gn)].map((_,i)=>{const d=iso(new Date(P(a).getFullYear(),P(a).getMonth(),i+1));const v=V.gun[d];return `<span class="ys-d lv${gunSev(v)}${d===t?" today":""}" title="${esc(fmtS(d))}: ${v?`${v.d} görev, ${fmtMin(v.m)}`:"çalışma yok"}"><i>${i+1}</i></span>`}).join("");
  return band("hafta",`${MON[P(a).getMonth()]} ${P(a).getFullYear()} · ${V.pl?`${V.dn}/${V.pl} görev tamamlandı`:"Bu ay görev planlanmamış"}`)+`<div class="wrap">
  <div class="wk-nav"><button type="button" class="btn" data-act="bkay" data-n="-1" aria-label="Önceki ay">‹</button><b>${MON[P(a).getMonth()]} ${P(a).getFullYear()}</b><button type="button" class="btn" data-act="bkay" data-n="1" aria-label="Sonraki ay">›</button>${a!==ayBas(t)?`<button type="button" class="btn quiet" data-act="bkay" data-n="0">Bu ay</button>`:""}${olcekSec("bk",bkO)}</div>
  ${bakisMinis(V,"Aylık toplam süre")}
  <div class="card"><h2>Ayın günleri <small>tamamlanan görev ve süreye göre</small></h2><div class="ys" style="--n:${gn}">${ser}</div></div>
  ${isBarlar(V,"İş iş ilerleme")}</div>`}

// ---------- Bakış · Yıl
function vBakisYil(){const t=today();if(!bkYil)bkYil=P(t).getFullYear();const y=bkYil;const a=`${y}-01-01`,z=`${y}-12-31`;const V=bakisVeri(a,z);
  let d=monday(a);const son=addD(monday(z),6);let hm="",ayEt="",kol=0,sonAy=-1;
  while(d<=son){if(P(d).getDay()===1){const m=P(addD(d,6)).getMonth();const yy=P(addD(d,6)).getFullYear();if(m!==sonAy&&yy===y){ayEt+=`<span style="grid-column:${kol+1}">${MON3[m]}</span>`;sonAy=m}kol++}
    const ic=d>=a&&d<=z;const v=V.gun[d];hm+=ic?`<span class="hm-d lv${gunSev(v)}${d===t?" today":""}" title="${esc(hmBilgi(d,v))}" data-i="${esc(hmBilgi(d,v))}"></span>`:`<span class="hm-d bos"></span>`;d=addD(d,1)}
  const aylik=[...Array(12)].map((_,m)=>{const aa=iso(new Date(y,m,1));const v=bakisVeri(aa,aySon(aa));return{m,d:v.dn,dk:v.dk}});const mx=Math.max(1,...aylik.map(x=>x.d));
  setTimeout(()=>{const k=document.querySelector(".hm-k"),b=k&&(k.querySelector(".hm-d.today")||(y<P(t).getFullYear()?k.querySelector(".hm-d:last-child"):null));if(b&&k.scrollWidth>k.clientWidth)k.scrollLeft=Math.max(0,b.offsetLeft-k.clientWidth+60)},0);
  return band("hafta",`${y} · ${V.dn} görev tamamlandı · ${fmtMin(V.dk)}`)+`<div class="wrap">
  <div class="wk-nav"><button type="button" class="btn" data-act="bkyil" data-n="-1" aria-label="Önceki yıl">‹</button><b>${y}</b><button type="button" class="btn" data-act="bkyil" data-n="1" aria-label="Sonraki yıl">›</button>${y!==P(t).getFullYear()?`<button type="button" class="btn quiet" data-act="bkyil" data-n="0">Bu yıl</button>`:""}${olcekSec("bk",bkO)}</div>
  ${bakisMinis(V,"Yıllık toplam süre")}
  <div class="card"><h2>Yılın günleri <small>tamamlanan görev ve çalışma süresine göre</small></h2>
   <div class="hm-k"><div class="hm" style="--k:${kol}"><div class="hm-ay" aria-hidden="true">${ayEt}</div><div class="hm-wd" aria-hidden="true"><span>Pzt</span><span></span><span>Çar</span><span></span><span>Cum</span><span></span><span></span></div><div class="hm-g" role="img" aria-label="${y} yılı çalışma ısı haritası">${hm}</div></div></div>
   <p class="hm-bilgi" aria-live="polite"></p><p class="hm-lj" aria-hidden="true">Az ${[0,1,2,3,4].map(i=>`<span class="hm-d lv${i}"></span>`).join("")} Çok</p></div>
  <div class="card"><h2>Aylara göre <small>tamamlanan görev</small></h2><div class="ac">${aylik.map(x=>`<button type="button" class="ac-c" data-act="bkaysec" data-m="${iso(new Date(y,x.m,1))}" title="${MON[x.m]}: ${x.d} görev, ${fmtMin(x.dk)}"><span class="ac-v">${x.d||""}</span><span class="ac-b"><i style="height:${x.d/mx*100}%"></i></span><span class="ac-l">${MON3[x.m]}</span></button>`).join("")}</div></div>
  ${isBarlar(V,"İşlerin yıllık dağılımı")}</div>`}

// ---------- Etkileşim
document.addEventListener("click",e=>{const o=e.target.closest("[data-olc]");if(o){const [k,v]=o.dataset.olc.split("|");if(k==="tk"){if(v==="yil"&&tkAy)tkYil=P(tkAy).getFullYear();if(v==="ay"&&tkYil&&!tkAy)tkAy=`${tkYil}-01-01`;tkO=v}else{if(v==="yil"&&bkAy)bkYil=P(bkAy).getFullYear();bkO=v}render();return}
  const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act,n=+b.dataset.n;
  if(a==="tkay"){tkAy=n?ayKay(tkAy,n):ayBas(today());render()}
  else if(a==="tkyil"){tkYil=n?tkYil+n:P(today()).getFullYear();render()}
  else if(a==="tkaysec"){tkAy=b.dataset.m;tkO="ay";render();scrollTo(0,0)}
  else if(a==="aygun"){gunAc(b.dataset.d)}
  else if(a==="bkay"){bkAy=n?ayKay(bkAy,n):ayBas(today());render()}
  else if(a==="bkyil"){bkYil=n?bkYil+n:P(today()).getFullYear();render()}
  else if(a==="bkaysec"){bkAy=b.dataset.m;bkO="ay";render();scrollTo(0,0)}});
// Isı haritası ipucu: üzerine gelince ya da dokununca
function hmGoster(e){const c=e.target.closest&&e.target.closest(".hm-g .hm-d[data-i]");if(!c)return;const o=document.querySelector(".hm-bilgi");if(!o)return;o.textContent=c.dataset.i;document.querySelectorAll(".hm-d.sec").forEach(x=>x.classList.remove("sec"));c.classList.add("sec")}
document.addEventListener("mouseover",hmGoster);document.addEventListener("click",hmGoster);
