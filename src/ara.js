// ===== Akıllı arama (Ctrl+K / Cmd+K) =====
// Bütün veri yerelde (S) olduğu için arama istemcide, her tuşta yapılır.
// Türkçe duyarlı: tr küçük harf + şapka/aksan katlama (â→a, î→i, û→u, ş→s, ç→c, ğ→g, ö→o, ü→u, ı→i).
const trKat=s=>String(s||"").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").replace(/['’‘`ʼ]/g,"");
let araQ="",araSec=0,araL=[];
const ARA_GRUP=[["gorev","Görevler"],["is","İşler"],["hedef","Hedefler"],["kitap","Kitaplar"],["belge","Belgeler"],["not","Okuma notları"],["gufte","Güfteler"]];
const ARA_MAX=7;
const DUR_ROZ={yapilacak:["Yapılacak","todo"],devam:["Devam ediyor","prog"],bitti:["Tamamlandı","done"]};
const OK_ROZ={sirada:["Sırada","todo"],okunuyor:["Okunuyor","prog"],bitti:["Bitti","done"]};
// Eşleşme puanı: bütün kelimeler alanlardan birinde geçmeli; başlıkta baştan geçen en önde
function araPuan(T,alanlar){const A=alanlar.map(trKat);let p=0;
  for(const t of T){let en=0;A.forEach((a,i)=>{const j=a.indexOf(t);if(j<0)return;const v=(i===0?(j===0?30:a[j-1]===" "?20:12):(a[j-1]===" "||j===0?6:3));if(v>en)en=v});if(!en)return 0;p+=en}
  return p}
function araKes(metin,T,n){const s=String(metin||"").replace(/\s+/g," ").trim();if(!s)return "";const k=trKat(s);let j=-1;for(const t of T){j=k.indexOf(t);if(j>-1)break}
  if(j<0||s.length<=n)return s.length>n?s.slice(0,n)+"…":s;const b=Math.max(0,j-Math.floor(n/3));return (b?"…":"")+s.slice(b,b+n)+(b+n<s.length?"…":"")}
function araIsle(q){const T=trKat(q).split(/\s+/).filter(Boolean);const R={};ARA_GRUP.forEach(([k])=>R[k]=[]);if(!T.length)return R;
  const ekle=(k,p,o)=>{if(p)R[k].push(Object.assign(o,{p}))};
  (S.gorevler||[]).forEach(g=>{const w=isBy(g.is)||{};ekle("gorev",araPuan(T,[g.ad,g.not,(g.alt||[]).map(a=>a.t).join(" "),w.ad,(g.gunluk||[]).map(n=>n.metin).join(" ")]),
    {t:g.ad,alt:[w.ad,g.tarih?fmtS(g.tarih):""].filter(Boolean).join(" · "),roz:DUR_ROZ[g.done?"bitti":g.durum||"yapilacak"],renk:col(w),git:()=>{if(g.done){aq=g.ad;go("arsiv")}else go("gorev-"+g.id)}})});
  (S.isler||[]).forEach(w=>ekle("is",araPuan(T,[w.ad,w.not,(KALIP[w.kalip]||{}).ad]),{t:w.ad,alt:[(KALIP[w.kalip]||{}).ad,w.durum==="bitti"?"Arşivde":""].filter(Boolean).join(" · "),renk:col(w),git:()=>go("is-"+w.id)}));
  (S.hedefler||[]).forEach(h=>ekle("hedef",araPuan(T,[h.ad,h.not]),{t:h.ad,alt:[h.tarih?fmtS(h.tarih):"",araKes(h.not,T,60)].filter(Boolean).join(" · "),git:()=>go("plan")}));
  (S.kitaplar||[]).forEach(k=>ekle("kitap",araPuan(T,[k.ad,k.yazar,k.not]),{t:k.ad,alt:[k.yazar,k.sayfa?`s. ${k.sayfa}`:""].filter(Boolean).join(" · "),roz:OK_ROZ[k.durum],git:()=>{okTab="kitap";okQ=k.ad;go("is-"+(k.is||(okumaIsi()||{}).id||"plan"))}}));
  (S.belgeler||[]).forEach(b=>{ekle("belge",araPuan(T,[b.ad,b.yazar,b.tur]),{t:b.ad,alt:[b.tur,b.yazar].filter(Boolean).join(" · "),roz:OK_ROZ[b.durum],git:()=>go("oku-"+b.id)});
    (b.isaretler||[]).forEach(x=>ekle("not",araPuan(T,[x.metin,x.not]),{t:araKes(x.not||x.metin,T,90),alt:`${b.ad} · s. ${x.p||"?"}`+(x.not&&x.metin?` · “${araKes(x.metin,T,40)}”`:""),git:()=>go(`oku-${b.id}~${x.id}`)}))});
  const G=S.gufte||{};const eserL=[...new Set([...(typeof eserler==="function"?eserler():[]),...Object.keys(G)])];
  eserL.forEach(e=>ekle("gufte",araPuan(T,[e,G[e]]),{t:e,alt:G[e]?araKes(G[e],T,70):"Güftesi henüz eklenmedi",git:()=>{go("is-mesk");setTimeout(()=>openGufte(e),60)}}));
  Object.values(R).forEach(L=>L.sort((a,b)=>b.p-a.p));return R}

function araAc(){if(!(user&&member))return;let D=$("ara");
  if(!D){D=document.createElement("div");D.id="ara";D.className="ara";D.innerHTML=`<div class="ara-bg" data-ara="kapat"></div>
   <div class="ara-p" role="dialog" aria-modal="true" aria-label="Ara">
    <div class="ara-q"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
     <input id="ara-i" type="search" autocomplete="off" spellcheck="false" placeholder="Görev, iş, kitap ya da not ara" aria-label="Ara" role="combobox" aria-expanded="true" aria-controls="ara-l" aria-autocomplete="list">
     <button type="button" class="ara-x" data-ara="kapat" aria-label="Kapat">Esc</button></div>
    <div class="ara-l" id="ara-l" role="listbox" aria-label="Sonuçlar"></div>
    <div class="ara-f" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> gez</span><span><kbd>Enter</kbd> aç</span><span><kbd>Esc</kbd> kapat</span></div>
   </div>`;document.body.appendChild(D);
   $("ara-i").addEventListener("input",e=>{araQ=e.target.value;araSec=0;araCiz()})}
  D.hidden=false;document.body.classList.add("ara-on");const i=$("ara-i");i.value=araQ;araCiz();i.focus();i.select()}
function araKapat(){const D=$("ara");if(!D||D.hidden)return;D.hidden=true;document.body.classList.remove("ara-on");const b=$("ara-b");if(b&&b.offsetParent)b.focus()}
function araCiz(){const L=$("ara-l");if(!L)return;const q=araQ.trim();araL=[];
  if(!q){L.innerHTML=`<p class="ara-bos">Görevlerin, işlerin, hedeflerin, kitapların, PDF'lerin, okuma notların ve güftelerin içinde arar. Şapkalı harfleri yazman gerekmez: “hikaye” yazınca “hikâye”yi de bulur.</p>`;$("ara-i").removeAttribute("aria-activedescendant");return}
  const R=araIsle(q);let h="";
  ARA_GRUP.forEach(([k,ad])=>{const G=R[k];if(!G.length)return;
    h+=`<div class="ara-g" role="presentation"><div class="ara-gh">${ad}<small>${G.length}</small></div>`;
    G.slice(0,ARA_MAX).forEach(o=>{const n=araL.length;araL.push(o);
      h+=`<div class="ara-o${n===araSec?" on":""}" id="ara-o${n}" role="option" aria-selected="${n===araSec}" data-ara-o="${n}">${o.renk?`<span class="dot" style="--c:${o.renk}"></span>`:`<span class="ara-ik">${ARA_IK[k]}</span>`}<span class="ara-t"><b>${esc(o.t)}</b>${o.alt?`<small>${esc(o.alt)}</small>`:""}</span>${o.roz?`<span class="ara-roz ${o.roz[1]}">${o.roz[0]}</span>`:""}</div>`});
    if(G.length>ARA_MAX)h+=`<div class="ara-daha">${G.length-ARA_MAX} sonuç daha; aramayı daralt.</div>`;h+=`</div>`});
  L.innerHTML=h||`<p class="ara-bos">“${esc(q)}” için sonuç yok. Başka bir kelimeyle dene.</p>`;
  if(araSec>=araL.length)araSec=Math.max(0,araL.length-1);
  const i=$("ara-i");if(araL.length)i.setAttribute("aria-activedescendant","ara-o"+araSec);else i.removeAttribute("aria-activedescendant")}
function araSecim(n){if(!araL.length)return;araSec=(n+araL.length)%araL.length;document.querySelectorAll(".ara-o").forEach((e,i)=>{e.classList.toggle("on",i===araSec);e.setAttribute("aria-selected",i===araSec)});
  const e=$("ara-o"+araSec);if(e)e.scrollIntoView({block:"nearest"});$("ara-i").setAttribute("aria-activedescendant","ara-o"+araSec)}
function araGit(n){const o=araL[n];if(!o)return;araKapat();if(OD&&OD.acik)odKucult();o.git()}
const ARA_IK={gorev:"✓",is:"▦",hedef:"◎",kitap:`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>`,
  belge:`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>`,
  not:`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>`,
  gufte:`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>`};

document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==="k"||e.key==="K")){if(!(user&&member))return;e.preventDefault();const D=$("ara");if(D&&!D.hidden)araKapat();else araAc();return}
  const D=$("ara");if(!D||D.hidden)return;
  if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();araKapat()}
  else if(e.key==="ArrowDown"){e.preventDefault();araSecim(araSec+1)}
  else if(e.key==="ArrowUp"){e.preventDefault();araSecim(araSec-1)}
  else if(e.key==="Enter"&&e.target.id==="ara-i"){e.preventDefault();araGit(araSec)}
  else if(e.key==="Tab"){e.preventDefault();$("ara-i").focus()}},true);
document.addEventListener("click",e=>{if(e.target.closest("#ara-b")){araAc();return}
  const o=e.target.closest("[data-ara-o]");if(o){araGit(+o.dataset.araO);return}
  if(e.target.closest("[data-ara=kapat]"))araKapat()});
