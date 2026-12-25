// ===== Bugün ekranı: sıradaki iş önde, kalanlar sade liste + görev ayrıntısı paneli =====
// Sıradaki iş: önce çalışılan görev, sonra "Sıraya en öne al" denilen (isteğe bağlı g.one alanı), sonra devam edenler, sonra işlerin sırası.
const BGA=new Set();let bgOnceki=null; // açık bölümler; hangi iş öndeydi (yalnız değişince yumuşak geçiş)
const oneBu=g=>(g.one||"").slice(0,10)===today()?g.one:"";
function bgSira(L){const i=g=>{const n=S.isler.findIndex(w=>w.id===g.is);return n<0?1e6:n};const kos=g=>OD&&OD.id===g.id?1:0,dv=g=>g.durum==="devam"?1:0;
  return L.map((g,n)=>({g,n})).sort((a,b)=>kos(b.g)-kos(a.g)||(oneBu(a.g)<oneBu(b.g)?1:oneBu(a.g)>oneBu(b.g)?-1:0)||dv(b.g)-dv(a.g)||i(a.g)-i(b.g)||a.n-b.n).map(x=>x.g)}
const OKI=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`;
const gAc=(g,ic,cls)=>`<button type="button" class="${cls}" data-gp="${esc(g.id)}" aria-haspopup="dialog">${ic}</button>`;
const bgTik=(g,sm)=>`<label class="ck${sm?" sm":""}"><input type="checkbox" data-done="${esc(g.id)}" ${g.done?"checked":""} aria-label="${esc(g.ad)} tamamlandı"><span></span></label>`;
// Göreve bağlı güfte ve bağlantılar
function gBag(g){const EG=eserOf(g);return EG.map(e=>`<button type="button" class="guf-l" data-act="gufte" data-e="${esc(e)}">Güfte${EG.length>1?" · "+esc(e.split(" ").slice(0,2).join(" ")):""}${(S.gufte||{})[e]?"":" <i>(boş)</i>"}</button>`).join("")+(g.h?`<a ${lnk(g.h)}>Aç ${ext(g.h)?"↗":"→"}</a>`:"")+(g.lk||[]).map(x=>`<a ${lnk(x.h)}>${esc(x.t)} ${ext(x.h)?"↗":"→"}</a>`).join("")}
function adimlar(g,n,sil){const A=g.alt||[];if(!A.length)return "";const L=A.map((a,i)=>({a,i})).slice(0,n||A.length);
  return `<ul class="adm">${L.map(({a,i})=>`<li class="${a.done?"done":""}"><label class="ck sm"><input type="checkbox" data-alt="${esc(g.id)}|${i}" ${a.done?"checked":""} aria-label="${esc(a.t)} yapıldı"><span></span></label>${a.h?`<a ${lnk(a.h)}>${esc(a.t)} ${ext(a.h)?"↗":"→"}</a>`:`<span class="adm-t">${esc(a.t)}</span>`}${sil?`<button type="button" class="adm-x" data-gpx="${i}" aria-label="Adımı sil: ${esc(a.t)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`:""}</li>`).join("")}</ul>${L.length<A.length?gAc(g,`${A.length-L.length} adım daha`,"bgn-lnk"):""}`}
function basla(g){const on=OD&&OD.id===g.id;return `<button type="button" class="btn main bgn-ana" data-od="ac" data-id="${esc(g.id)}">${odIkon}${on?`Çalışmaya dön${OD.calis?` · <span data-odt>${odSaat(odGoster())}</span>`:""}`:"Başla"+(g.min?` · ${fmtMin(g.min)}`:"")}</button>`}

function bgOn(it){if(it.a){const x=it.a;return `<section class="bgn-on" aria-label="Sıradaki iş"><div><p class="bgn-is">Sırada, Arapça</p><h2 class="bgn-h"><a href="${esc(x.h)}" target="_blank" rel="noopener">${esc(x.t)}</a></h2></div>
   <div class="bgn-dg"><a class="btn main bgn-ana" href="${esc(x.h)}" target="_blank" rel="noopener">Dersi aç ↗${x.min?` · ${fmtMin(x.min)}`:""}</a><button type="button" class="btn bgn-iki" data-act="arbitir" data-id="${esc(x.id)}">Bitti</button></div></section>`}
  const g=it.g,w=isBy(g.is)||{ad:"Diğer"},b=gBag(g);
  return `<section class="bgn-on${hl===g.id?" hl":""}" id="g-${esc(g.id)}" aria-label="Sıradaki iş"><div><p class="bgn-is">${g.durum==="devam"?"Devam ediyor":"Sırada"}, <a href="#is-${esc(g.is)}">${esc(w.ad)}</a></p><h2 class="bgn-h">${gAc(g,esc(g.ad),"")}</h2>${g.not?`<p class="bgn-not">${esc(g.not)}</p>`:""}</div>
   ${(g.alt||[]).length?`<div>${adimlar(g,6)}</div>`:""}${b?`<div class="it-ln">${b}</div>`:""}
   <div class="bgn-dg">${basla(g)}<button type="button" class="btn bgn-iki" data-act="bitir" data-id="${esc(g.id)}">Bitti</button>${gAc(g,"Ayrıntılar","bgn-lnk")}</div></section>`}
function bgSatir(it){if(it.a){const x=it.a;return `<li class="bgn-s"><label class="ck"><input type="checkbox" data-ardone="${esc(x.id)}" aria-label="${esc(x.t)} tamamlandı"><span></span></label><a class="bgn-o" href="${esc(x.h)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b><span class="bgn-w">Arapça ↗</span><span class="bgn-m">${x.min?fmtMin(x.min):""}</span></a></li>`}
  if(it.o){const o=it.o;return `<li class="bgn-s"><span class="bgn-k" aria-hidden="true">${ICON.okuma}</span><a class="bgn-o" href="${esc(o.h)}"><b>${esc(o.t)}</b><span class="bgn-w">${esc(o.w)}</span><span class="bgn-m">${esc(o.m)}</span></a></li>`}
  const g=it.g,A=g.alt||[];return `<li class="bgn-s${hl===g.id?" hl":""}" id="g-${esc(g.id)}">${bgTik(g)}${gAc(g,`<b>${esc(g.ad)}</b><span class="bgn-w">${esc((isBy(g.is)||{}).ad||"Diğer")}${A.length?` · ${altDone(g)}/${A.length} adım`:""}</span><span class="bgn-m">${g.min?fmtMin(g.min):""}</span>`,"bgn-o")}</li>`}
function bgBolum(k,baslik,ic,ac){return `<details class="bgn-d" data-bgd="${k}"${BGA.has(k)||ac?" open":""}><summary>${OKI}<span>${baslik}</span></summary>${ic}</details>`}
const bgGorev=(g,tasi)=>`<li class="bgn-s${g.done?" done":""}${hl===g.id?" hl":""}" id="g-${esc(g.id)}">${bgTik(g)}${gAc(g,`<b>${esc(g.ad)}</b><span class="bgn-w">${esc((isBy(g.is)||{}).ad||"")}${tasi?" · "+esc(rel(g.tarih)):bitSaat(g)?" · "+bitSaat(g):""}</span>`,"bgn-o")}${tasi?`<button type="button" class="bgn-lnk" data-act="bugune" data-id="${esc(g.id)}">Bugüne al</button>`:""}</li>`;

function vBugun(){const t=today();
  const arW=isBy("arapca"),ar=arW&&arW.durum!=="bitti"?arapcaGun(t):[];
  const acik=bgSira(S.gorevler.filter(g=>g.tarih===t&&!g.done)),biten=S.gorevler.filter(g=>g.done&&bitGun(g)===t),gec=S.gorevler.filter(g=>!g.done&&g.tarih<t).sort((a,b)=>a.tarih<b.tarih?-1:1);
  const arA=ar.filter(x=>!x.done),L=[...acik.map(g=>({g})),...arA.map(a=>({a}))];
  const now=simdi(),B=(S.belgeler||[]).filter(b=>b.durum==="okunuyor"&&!now.some(k=>k.belge===b.id)).slice(0,3);
  const ok=[...now.map(k=>({h:k.belge?"#oku-"+k.belge:"#is-"+(k.is||"plan"),t:k.ad,w:k.durum==="sirada"?"Okuma, bugün başlıyor":"Okuma",m:k.sayfa?`s. ${k.kalan||0}/${k.sayfa}`:""})),...B.map(b=>({h:"#oku-"+b.id,t:b.ad,w:b.tur||"Okuma",m:b.sayfaSay?`s. ${b.kalinan||1}/${b.sayfaSay}`:""}))];
  const goster=new Set([...acik,...gec].map(g=>g.id).concat(now.map(k=>k.id),now.map(k=>k.belge),B.map(b=>b.id)));dvL=devamAdaylari().filter(o=>!goster.has(o.id));
  const bitN=biten.length+ar.length-arA.length,kalN=L.length;const dkL=L.map(x=>+(x.g||x.a).min||0),dk=dkL.reduce((a,b)=>a+b,0);
  const ilk=L[0],ilkId=ilk?(ilk.g||ilk.a).id:"",yeni=bgOnceki!==null&&bgOnceki!==ilkId;bgOnceki=ilkId;
  const sonra=[...L.slice(1),...ok.map(o=>({o}))];
  const reh=ilkRehber(),n=bitN+kalN;
  const cub=n?`<div class="bgn-cb" aria-hidden="true">${n<=14?Array.from({length:n},(_,i)=>`<i class="${i<bitN?"on":""}"></i>`).join(""):`<i class="on" style="flex:${bitN}"></i><i style="flex:${kalN}"></i>`}</div>`:"";
  const sure=dk?(dkL.every(Boolean)?`Kalanlar yaklaşık ${fmtMin(dk)} sürer.`:`Süresi yazılı olanlar yaklaşık ${fmtMin(dk)}.`):"";
  const oz=!n?"":kalN?`${bitN?`${bitN} görev bitti, `:""}${kalN} görev kaldı. ${sure}`:`Bugünkü ${bitN} görev bitti.`;
  const hlB=biten.some(g=>g.id===hl),hlG=gec.some(g=>g.id===hl);
  return `<div class="bgn"><h1 class="sr">Bugün</h1><div class="bgn-c">
   <div class="bgn-u"><span>${esc(fmt(t))}</span><button type="button" class="bgn-lnk bgn-ek" data-act="ekle">${ICON.arti}Görev ekle</button></div>
   ${oz?`<div class="bgn-oz tel">${cub}<p>${oz}</p></div>`:""}
   ${reh||(ilk?`<div class="${yeni?"bgn-yeni":""}">${bgOn(ilk)}</div>`:`<section class="bgn-on${yeni?" bgn-yeni":""}"><div><h2 class="bgn-h">${bitN?"Bugünün işleri bitti":"Bugün için görev yok"}</h2><p class="bgn-not">${gec.length?"İstersen önceki günlerden bekleyen bir işi bugüne alabilirsin.":bitN?"Günü burada kapatabilir ya da yeni bir görev ekleyebilirsin.":"Bir görev ekleyebilir ya da Takvim'den bugüne iş alabilirsin."}</p></div></section>`)}
   ${sonra.length?`<section><h2 class="bgn-b">${ilk?"Sonra":"Okuma"}</h2><ul class="bgn-l">${sonra.map(bgSatir).join("")}</ul></section>`:""}
   ${gec.length||dvL.length||biten.length?`<div>${gec.length?bgBolum("gec",`Önceki günlerden ${gec.length} görev bekliyor`,`<ul class="bgn-l">${gec.map(g=>bgGorev(g,1)).join("")}</ul>`,hlG):""}${dvL.length?bgBolum("dv",`Yarım kalan ${dvL.length} öğe var`,`<div class="bgn-dv">${dvL.slice(0,6).map((o,i)=>dvSatir(o,i,false)).join("")}</div>`):""}${biten.length?bgBolum("bit",`Bugün ${biten.length} görev bitti`,`<ul class="bgn-l">${biten.map(g=>bgGorev(g)).join("")}</ul>`,hlB):""}</div>`:""}
  </div><aside class="bgn-y">${oz?`<div class="bgn-oz">${cub}<p>${oz}</p></div>`:""}${gununSozu()}</aside></div>`}
document.addEventListener("toggle",e=>{const k=e.target.dataset&&e.target.dataset.bgd;if(k)e.target.open?BGA.add(k):BGA.delete(k)},true);

// --- Görev ayrıntısı paneli: bilgisayarda sağdan, telefonda alttan. Değişiklikler alandan çıkınca kaydedilir.
let gpId=null,gpDon=null,gpT=null,gpYama=false;
const gpAcik=()=>{const d=$("gpan");return !!(d&&gpId&&!d.hidden)};
function gpCiz(){const d=$("gpan"),g=gBy(gpId);if(!d||!g)return;const w=isBy(g.is)||{},b=gBag(g),c=calisilan(g);
  const W=S.isler.filter(x=>x.durum!=="bitti"||x.id===g.is);const p=d.querySelector(".drw-p"),y=p?p.scrollTop:0;
  const a=document.activeElement,od=a&&d.contains(a)?(a.id||(a.dataset.alt?`[data-alt="${a.dataset.alt}"]`:"")):"";
  const ic=`<div class="gp-u"><a href="#is-${esc(g.is)}" data-act="gpkapat">${esc(w.ad||"Diğer")}</a><button type="button" class="gp-x" data-act="gpkapat" aria-label="Kapat"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
   <label class="gp-ad"><span class="sr">Görevin adı</span><textarea id="gp-ad" data-gf="ad" rows="1" maxlength="300">${esc(g.ad)}</textarea></label>
   <div class="bgn-dg">${g.done?`<button type="button" class="btn main bgn-ana" data-act="gpgeri">Yeniden aç</button>`:`${basla(g)}<button type="button" class="btn bgn-iki" data-act="bitir" data-id="${esc(g.id)}">Bitti</button>`}</div>
   <button type="button" class="bgn-lnk gp-sol" data-act="gpone" ${gpOneVar(g)?"":"hidden"}>Sıraya en öne al</button>
   ${b?`<div class="it-ln">${b}</div>`:""}
   <section class="gp-a"><h3>Adımlar</h3>${adimlar(g,0,1)}<form id="gp-adim"><input id="gp-yeni" class="gp-i" aria-label="Yeni adım" placeholder="Bir adım ekle" autocomplete="off" maxlength="200"><button class="btn">Ekle</button></form></section>
   <div class="gp-g"><label class="f">Gün<input id="gp-tarih" data-gf="tarih" type="date" value="${esc(g.tarih)}" required></label><label class="f">Süre (dakika)<input id="gp-min" data-gf="min" type="number" inputmode="numeric" min="0" step="5" value="${g.min||""}"></label>
    <label class="f">İş<select id="gp-is" data-gf="is">${W.map(x=>`<option value="${esc(x.id)}" ${x.id===g.is?"selected":""}>${esc(x.ad)}</option>`).join("")}</select></label><label class="f">Durum<select id="gp-durum" data-gf="durum">${Object.entries(GD).map(([k,v])=>`<option value="${k}" ${(g.durum||"yapilacak")===k?"selected":""}>${v}</option>`).join("")}</select></label></div>
   <label class="f">Not<textarea id="gp-not" data-gf="not" rows="3" placeholder="Aklında kalması gerekenleri yaz">${esc(g.not||"")}</textarea></label>
   ${c?`<p class="gp-c">Bugüne kadar ${fmtMin(c)} çalışıldı.</p>`:""}
   <button type="button" class="bgn-lnk gp-sil gp-sol" data-act="gpsil">Görevi sil</button>`;
  if(p){p.innerHTML=ic;p.scrollTop=y}else d.innerHTML=`<div class="drw-bg" data-act="gpkapat"></div><aside class="drw-p" role="dialog" aria-modal="true" aria-label="Görev ayrıntısı" tabindex="-1">${ic}</aside>`;
  gpBoy();if(od){const e=od[0]==="["?d.querySelector(od):$(od);if(e)e.focus({preventScroll:true})}}
const gpOneVar=g=>!g.done&&g.tarih===today()&&bgOnceki!==g.id;
function gpBoy(){const t=$("gp-ad");if(t){t.style.height="auto";t.style.height=t.scrollHeight+"px"}}
function gpAc(id){const g=gBy(id);if(!g)return;let d=$("gpan");if(!d){d=document.createElement("div");d.id="gpan";d.className="drw gpan";document.body.appendChild(d)}
  clearTimeout(gpT);gpDon=id;gpId=id;d.innerHTML="";d.hidden=false;gpCiz();document.documentElement.classList.add("gp-on");
  requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add("on")));d.querySelector(".drw-p").focus({preventScroll:true})}
// Yarım kalan yazı kaybolmasın: kapatmadan önce odaktaki alan bırakılır, tarayıcı değişikliği o anda bildirir
function gpKapat(){const d=$("gpan");if(!gpAcik())return;const a=document.activeElement;if(a&&d.contains(a))a.blur();
  gpId=null;d.classList.remove("on");document.documentElement.classList.remove("gp-on");clearTimeout(gpT);gpT=setTimeout(()=>{d.hidden=true;d.innerHTML=""},220);
  const x=$("dlg");if(x&&x.dataset.gun)gunAc(x.dataset.gun);const o=document.querySelector(`#dlg [data-gp="${CSS.escape(gpDon)}"],#main [data-gp="${CSS.escape(gpDon)}"]`);if(o)o.focus({preventScroll:true})}
// Alan değişikliğinden sonra panel baştan çizilmez: yoksa o anda basılan düğmenin tıklaması kaybolurdu. Yalnız bağlı yazılar yenilenir.
function gpYamala(g){const d=$("gpan"),l=d.querySelector(".gp-u a"),b=d.querySelector(".bgn-ana[data-od]"),o=d.querySelector('[data-act="gpone"]');
  l.textContent=(isBy(g.is)||{}).ad||"Diğer";l.href="#is-"+g.is;if(b){const y=document.createElement("div");y.innerHTML=basla(g);b.innerHTML=y.firstChild.innerHTML}if(o)o.hidden=!gpOneVar(g);
  d.querySelectorAll("[data-gf]").forEach(e=>{if(e!==document.activeElement&&"defaultValue" in e)e.defaultValue=e.value})}
function gpTaze(){const yama=gpYama;gpYama=false;if(!gpAcik())return;const g=gBy(gpId);if(!g){gpKapat();return}if(yama){gpYamala(g);return}const a=document.activeElement;if(a&&$("gpan").contains(a)&&a.matches("textarea,input:not([type=checkbox])")&&a.value!==a.defaultValue)return;gpCiz()}
function gpAlan(g,k,v){const eski=g[k];let y=v;
  if(k==="ad"){y=v.replace(/\s*\n\s*/g," ").trim();if(!y){$("gp-ad").value=eski;gpBoy();toast("Görevin bir adı olmalı");return}}
  if(k==="tarih"&&!v){$("gp-tarih").value=eski;return}
  if(k==="min")y=Math.max(0,+v||0);if(k==="not")y=v.trim();
  if(k==="durum"){if(v===(g.durum||"yapilacak"))return;if(v==="bitti"){gpKapat();tamamla(g,"bitti")}else{setDurum(g,v);save();render()}return}
  if(y===(eski??""))return;g[k]=y;g.son=nowISO();gpYama=true;save();render();
  if(k==="tarih")toastIs(y===today()?"Görev bugüne alındı":`Görev ${fmt(y)} gününe alındı`,null,()=>{g.tarih=eski});
  if(k==="is")toastIs(`Görev ${(isBy(y)||{}).ad||""} işine taşındı`,null,()=>{g.is=eski})}
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.gf;if(!k||!gpId)return;const g=gBy(gpId);if(g)gpAlan(g,k,e.target.value)});
document.addEventListener("input",e=>{if(e.target.id==="gp-ad")gpBoy()});
document.addEventListener("submit",e=>{if(e.target.id!=="gp-adim")return;e.preventDefault();const g=gBy(gpId),i=$("gp-yeni"),t=i.value.trim();if(!g)return;if(!t){i.focus();return}
  i.value="";(g.alt=g.alt||[]).push({t,h:"",done:false});if(g.done)setDurum(g,"devam");g.son=nowISO();save();render();gpCiz();$("gp-yeni").focus()});
document.addEventListener("click",e=>{const o=e.target.closest("[data-gp]");if(o){hl=null;gpAc(o.dataset.gp);return}
  const x=e.target.closest("[data-gpx]");if(x){const g=gBy(gpId),i=+x.dataset.gpx;if(!g)return;const [a]=g.alt.splice(i,1);g.son=nowISO();save();render();toastIs("Adım silindi",null,()=>{g.alt.splice(i,0,a)});return}
  const a=e.target.closest("[data-act]");if(!a)return;const k=a.dataset.act;
  if(k==="arbitir"){arDone(a.dataset.id,true);return}
  if(k==="bitir"){const g=gBy(a.dataset.id);if(!g)return;gpKapat();tamamla(g,"bitti");return}
  if(!gpAcik())return;
  if(k==="gpkapat"||k==="gufte"){gpKapat();return}const g=gBy(gpId);if(!g)return;
  if(k==="gpgeri"){setDurum(g,"devam");if(g.tarih<today())g.tarih=today();save();render();toast("Görev yeniden açıldı")}
  else if(k==="gpone"){const eski=g.one;g.one=nowISO()+":"+pad(new Date().getSeconds());gpKapat();save();render();toastIs("Görev sıranın başına alındı",null,()=>{if(eski)g.one=eski;else delete g.one});scrollTo({top:0})}
  else if(k==="gpsil"){const i=S.gorevler.indexOf(g);gpKapat();S.gorevler.splice(i,1);save();render();toastIs("Görev silindi",null,()=>{S.gorevler.splice(Math.min(i,S.gorevler.length),0,g)})}});
document.addEventListener("click",e=>{if(gpAcik()&&e.target.closest('#gpan [data-od="ac"]'))gpKapat()});
document.addEventListener("keydown",e=>{if(!gpAcik())return;const d=$("gpan"),u=$("gdrw");if(u&&!u.hidden)return;
  if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();gpKapat();return}
  if(e.key==="Enter"&&e.target.id==="gp-ad"){e.preventDefault();e.target.blur();return}
  if(e.key==="Tab"){const F=[...d.querySelectorAll("a[href],button:not([disabled]),input,select,textarea")];if(!F.length)return;const i=F.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&i===F.length-1){e.preventDefault();F[0].focus()}}},true);
addEventListener("hashchange",gpKapat);
