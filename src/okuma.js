// ===== Okumalarım: kitap planı, PDF belgeleri, okuyucu (çizme ve not) =====
const KAPLAN=/*__KAPLAN__*/[];
const NOTION=/*__NOTION__*/null;
const KD={sirada:"Sırada",okunuyor:"Okunuyor",bitti:"Bitti"};
const BTUR=["Makale","Kitap","Ders notu","Diğer"];
const RENKLER=[["sari","#facc15","Sarı"],["yesil","#4ade80","Yeşil"],["mavi","#60a5fa","Mavi"],["pembe","#f472b6","Pembe"]];
const GCID=(window.GOOGLE_CLIENT_ID||"").trim();
const kBy=id=>(S.kitaplar||[]).find(k=>k.id===id);
const bBy=id=>(S.belgeler||[]).find(b=>b.id===id);

// --- Notion'daki okuma planı sahibin alanına bir kez aktarılır
function migrate(){migKaplan();migNotion();migNota1()}
// 17 Aralık: Mefâtîhu'l-Hüdâ'nın notası değişti (Buhûrîzâde Abdülkerîm Efendi, Düyek)
function migNota1(){if(!user||!isOwner(user)||!S||(S.mig||{}).nota1)return;let n=0;
  (S.gorevler||[]).forEach(g=>{(g.lk||[]).forEach(l=>{if(/yedinota\.com\/nota\/12661/.test(l.h||"")){l.h="https://drive.google.com/file/d/17hDyRtgzZqe6LSn_ohhPDhX1lxJobdEH/view";n++;
    g.not=(g.not||"").replace("Rast (Rehâvî) / Fahte (notada Sofyan) • Itrî","Rast tevşih / Düyek • Buhûrîzâde Abdülkerîm Efendi (yeni nota)")}})});
  S.mig.nota1=today();if(n)save()}
function migKaplan(){if(!user||!isOwner(user)||!S||S.mig.kaplan||!KAPLAN.length)return;
  S.kitaplar=KAPLAN.map((b,i)=>({id:"kp"+i,sira:b[0],ad:b[1],yazar:b[2],asama:b[3],tur:b[4],ps:b[5],pe:b[6],not:b[7],durum:"sirada",sayfa:0,kalan:0,baslama:"",bitis:"",belge:""}));
  S.mig.kaplan=today();save()}
// Notion'daki Meşk planı, Günlük Meşk Takvimi ve Classroom Ödevleri (yalnız sahip, bir kez)
function migNotion(){if(!user||!isOwner(user)||!S||S.mig.notion||!NOTION)return;
  const is=(id,ad,yeni)=>{let w=S.isler.find(x=>x.id===id)||S.isler.find(x=>(x.ad||"").toLocaleLowerCase("tr")===ad.toLocaleLowerCase("tr"));if(!w){w=Object.assign({id,ad,durum:"aktif",hedef:"",acik:false,olusma:today(),not:"",tasinacak:""},yeni);S.isler.push(w)}w.tasinacak="";return w};
  const var_=(wid,ad,t)=>S.gorevler.some(g=>g.is===wid&&g.ad===ad&&g.tarih===t);
  const m=is("mesk","Meşk",{kalip:"program",renk:"bordo",url:""});
  if(!(m.defter||"").trim())m.defter=NOTION.plan;else if(!m.defter.includes("Meşk ve Repertuvar Planı"))m.defter=NOTION.plan+"\n\n"+m.defter;
  const AL={A:"A günü · Tevşih",B:"B günü · B. Sıtkı Sezgin",T:"Tekrar"};
  NOTION.mesk.forEach(([t,a,ad,mu,h,nt,k,n])=>{if(var_(m.id,ad,t))return;const lk=[];if(k)lk.push({t:"Kayıt",h:k});if(n)lk.push({t:"Nota",h:n});
    S.gorevler.push({id:uid(),is:m.id,ad,tarih:t,min:a==="T"?25:50,h:"",lk,not:[AL[a],mu,h,nt].filter(Boolean).join(" · "),alt:(NOTION.meskAlt[a]||[]).map(x=>({t:x,h:"",done:false})),done:false,durum:"yapilacak"})});
  const c=is("classroom","Classroom",{kalip:"odev",renk:"kehribar",url:"https://classroom.google.com/"});
  NOTION.classroom.forEach(([ad,t,d,nt,u])=>{if(var_(c.id,ad,t))return;const bit=d==="notlandi"||d==="teslim";
    S.gorevler.push({id:uid(),is:c.id,ad,tarih:t,min:0,h:"",lk:[{t:"Classroom'da aç",h:u}],not:nt,alt:[],done:bit,durum:bit?"bitti":"yapilacak",bitis:bit?t:""})});
  const o=S.isler.find(x=>x.id==="okuma");if(o)o.tasinacak="";
  S.mig.notion=today();save()}

// --- Bu cihazdaki PDF deposu (IndexedDB)
const IDB={p:null,open(){return this.p||(this.p=new Promise((ok,no)=>{try{const r=indexedDB.open("mecmua-pdf",1);r.onupgradeneeded=()=>r.result.createObjectStore("dosya");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}))},
  async tx(mode,fn){const d=await this.open();return new Promise(ok=>{try{const st=d.transaction("dosya",mode).objectStore("dosya");const r=fn(st);r.onsuccess=()=>ok(r.result??null);r.onerror=()=>ok(null)}catch(e){ok(null)}})},
  get(k){return this.tx("readonly",s=>s.get(k))},put(k,v){return this.tx("readwrite",s=>s.put(v,k))},del(k){return this.tx("readwrite",s=>s.delete(k))}};
const fkey=id=>`${user&&user.uid||"yerel"}:${id}`;

// --- Google Drive (yalnız bu sitenin oluşturduğu dosyalara erişim: drive.file)
let gTok=null,gExp=0,gisP=null;
const driveOn=()=>!!GCID;
function gisLoad(){return gisP||(gisP=new Promise((ok,no)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return ok();const e=document.createElement("script");e.src="https://accounts.google.com/gsi/client";e.onload=ok;e.onerror=()=>{gisP=null;no(new Error("gis"))};document.head.appendChild(e)}))}
let tokP=null;
function driveToken(){if(gTok&&Date.now()<gExp-60000)return Promise.resolve(gTok);return tokP||(tokP=tokAl().finally(()=>{tokP=null}))}
async function tokAl(){await gisLoad();
  return new Promise((ok,no)=>{const c=google.accounts.oauth2.initTokenClient({client_id:GCID,scope:"https://www.googleapis.com/auth/drive.file",login_hint:user&&user.email||"",
    callback:r=>{if(!r||r.error){no(r||{});return}gTok=r.access_token;gExp=Date.now()+(+r.expires_in||3600)*1000;ok(gTok)},error_callback:e=>no(e||{})});c.requestAccessToken({prompt:S.driveOk?"":"consent"})})}
async function gfetch(url,opt){const t=await driveToken();opt=opt||{};opt.headers=Object.assign({},opt.headers,{Authorization:"Bearer "+t});const r=await fetch(url,opt);if(!r.ok)throw new Error("drive "+r.status);S.driveOk=1;return r}
async function driveFolder(){if(S.driveKlasor)return S.driveKlasor;
  const r=await gfetch("https://www.googleapis.com/drive/v3/files?fields=id",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Mecmûa",mimeType:"application/vnd.google-apps.folder"})});
  S.driveKlasor=(await r.json()).id;save();return S.driveKlasor}
async function driveUpload(file,name){const fid=await driveFolder();const bd="mecmua"+uid();
  const meta=JSON.stringify({name:name.endsWith(".pdf")?name:name+".pdf",parents:[fid],mimeType:"application/pdf"});
  const body=new Blob([`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${bd}\r\nContent-Type: application/pdf\r\n\r\n`,file,`\r\n--${bd}--`]);
  const r=await gfetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+bd},body});return (await r.json()).id}
async function driveDownload(id){const r=await gfetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`);return await r.blob()}
async function driveDelete(id){try{await gfetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}`,{method:"DELETE"})}catch(e){}}
async function toDrive(b,file){if(!driveOn())return false;try{b.durumDrive="yukleniyor";render();b.driveId=await driveUpload(file,b.ad);b.kaynak="drive";delete b.durumDrive;save();render();return true}
  catch(e){delete b.durumDrive;b.kaynak="yerel";save();render();toast("Drive'a yüklenemedi; PDF bu cihazda duruyor");return false}}
const tokOk=()=>!!gTok&&Date.now()<gExp-60000;
// izin penceresi yalnız kullanıcı bir düğmeye bastığında açılır (telefon tarayıcıları kendiliğinden açılan pencereyi engeller)
async function getPdf(b,izin){let f=await IDB.get(fkey(b.id));if(f)return f;if(b.driveId&&driveOn()){if(!izin&&!tokOk())return "izin";f=await driveDownload(b.driveId);await IDB.put(fkey(b.id),f);HERE.add(b.id);return f}return null}
// bu cihazda kayıtlı PDF'ler (Drive'a yüklenmemiş belgelerin nerede durduğunu göstermek için)
let HERE=new Set(),hereT=0;
async function scanHere(){if(Date.now()-hereT<1500)return;hereT=Date.now();const n=new Set();for(const b of S.belgeler||[]){if(await IDB.get(fkey(b.id)))n.add(b.id)}
  const ch=[...n].join()!==[...HERE].join();HERE=n;if(ch&&(route==="okuma"||route==="is"))render()}

// --- Yükleme
async function addFiles(files,o){o=o||{};if(driveOn())driveToken().catch(()=>{});const L=[...files].filter(f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name));
  if(!L.length){toast("Yalnız PDF dosyaları yüklenebilir");return}
  for(const f of L){const b={id:uid(),ad:f.name.replace(/\.pdf$/i,""),tur:o.tur||"Makale",yazar:"",kaynak:"yerel",driveId:"",boyut:f.size,sayfaSay:0,kalinan:1,durum:"sirada",eklenme:nowISO(),bitis:"",kitap:o.kitap||"",kat:o.kat||"",isaretler:[],is:o.is||okIs||((okumaIsi()||{}).id||"")};
    await IDB.put(fkey(b.id),f);HERE.add(b.id);S.belgeler.unshift(b);if(o.kitap){const k=kBy(o.kitap);if(k)k.belge=b.id}save();render();toast(`${b.ad} yüklendi`);toDrive(b,f)}}

// --- Okumalarım sayfası
let okTab="kitap",okF="hepsi",okQ="",okOpen=null,okG="asama",katYeni=false;const okAc={kitap:undefined,belge:null};
// --- Kategoriler (kutucuklar)
const KRENK=["lacivert","zumrut","mor","bordo","kehribar","turkuaz","gul","gri"];
// Sürüm 14: kitaplık okuma kalıbındaki işlerin içinde; her okuma işinin kendi kitapları, belgeleri, kategorileri var (x.is)
let okIs="";
function okumaIsi(){return S.isler.find(w=>w.kalip==="okuma"&&w.durum!=="bitti")||S.isler.find(w=>w.kalip==="okuma")||null}
const okK=()=>(S.kitaplar||[]).filter(k=>k.is===okIs),okB=()=>(S.belgeler||[]).filter(b=>b.is===okIs);
const kats=t=>(S.kategoriler=S.kategoriler||[]).filter(c=>c.tip===t&&(!okIs||c.is===okIs));
const katBy=id=>(S.kategoriler||[]).find(c=>c.id===id);
const harf=t=>String(t||"?").trim().charAt(0).toLocaleUpperCase("tr")||"?";
const ARENK=["gri","zumrut","lacivert","mor","bordo","kehribar"];
const CK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const kRow=k=>{const b=k.belge&&bBy(k.belge);return `<div class="kr${k.durum==="bitti"?" done":""}" role="row"><span class="kn">${esc(String(k.sira))}</span><div class="kt"><b>${esc(k.ad)}</b><span>${esc(k.yazar||"")}${k.not?` · <i>${esc(k.not)}</i>`:""}</span></div>
        <span class="chip">${esc(k.tur||"")}</span><span class="kd">${k.ps?esc(fmtS(k.ps))+(k.pe?" – "+esc(fmtS(k.pe)):""):""}${k.bitis?`<br><b>Bitti: ${esc(fmtS(k.bitis.slice(0,10)))}</b>`:""}</span>${kSel(k)}
        <span class="ka">${okG==="kat"?katSel(k,"data-kkat"):""}${b?`<a class="btn quiet" href="#oku-${esc(b.id)}" title="PDF'i aç">PDF</a>`:`<label class="btn quiet" title="Bu kitaba PDF ekle">+ PDF<input type="file" accept="application/pdf" hidden data-up-kitap="${esc(k.id)}"></label>`}</span></div>`};
function kCardsHTML(G,tab,birim,bitTxt){const ac=okAc[tab];
  return `<div class="kcards" role="list">${G.map(g=>{const n=g.items.length,d=g.items.filter(x=>x.durum==="bitti").length,on=ac===g.key;
    return `<button type="button" role="listitem" class="kc${on?" on":""}" style="--c:${g.renk}" data-kac="${esc(g.key)}" aria-expanded="${on}"><span class="kc-u">${esc(g.ust)}</span><span class="kc-g" aria-hidden="true">${esc(g.g)}</span>
      <b class="kc-t">${esc(g.ad)}</b><span class="kc-n">${n} ${birim}${n?` · ${d} ${bitTxt}`:""}</span><span class="prog"><i style="width:${n?d/n*100:0}%"></i></span><span class="kc-a">${on?"▾ Kapat":"▸ "+(tab==="kitap"?"Kitapları gör":"Belgeleri gör")}</span><span class="kc-ck">${CK}</span></button>`}).join("")}
   ${okG==="kat"||tab==="belge"?(katYeni===tab?`<form class="kc yeni-f" id="f-kat"><label class="f">Yeni kategori<input name="ad" required maxlength="40" placeholder="${tab==="belge"?"Ör. Makale, ders notu, kitap":"Ör. Roman, Tarih, Felsefe"}"></label>${renkSec("lacivert")}<div class="row end"><button type="button" class="btn quiet" data-act="kvaz">Vazgeç</button><button class="btn main">Ekle</button></div></form>`
     :`<button type="button" class="kc yeni" data-act="kyeni"><span class="kc-plus" aria-hidden="true">+</span><b>Yeni kategori</b><small>${tab==="belge"?"Makalelerini konularına göre ayır":"Kitaplarını konularına göre ayır"}</small></button>`):""}</div>`}
function renkSec(v){return `<div class="rk-sec" role="radiogroup" aria-label="Renk">${KRENK.map(r=>`<label title="${r}"><input type="radio" name="renk" value="${r}" ${r===v?"checked":""}><span style="--c:${RENK[r]}"></span></label>`).join("")}</div>`}
function katPanelHead(g,tab,ekstra){const c=katBy(g.key);
  return `<div class="kpan-h"><span class="dot" style="--c:${g.renk}"></span><h2>${esc(g.ad)} <small>${g.items.length} ${tab==="kitap"?"kitap":"belge"}</small></h2>${ekstra||""}${c?`<button type="button" class="btn quiet" data-act="kduz">Düzenle</button>`:""}</div>
   ${c?`<form id="f-katduz" class="kpan-f" hidden data-id="${esc(c.id)}"><label class="f">Ad<input name="ad" value="${esc(c.ad)}" required maxlength="40"></label>${renkSec(c.renk)}<div class="row end"><button type="button" class="btn quiet warn" data-act="ksil" data-id="${esc(c.id)}">Kategoriyi sil</button><button class="btn main">Kaydet</button></div><small class="muted">Kategori silinince içindekiler "Kategorisiz"e geçer; hiçbir şey silinmez.</small></form>`:""}`}
function katSel(x,attr){const C=kats(okTab==="kitap"?"kitap":"belge");return `<select class="kat-sel" ${attr}="${esc(x.id)}" aria-label="Kategori"><option value="">Kategorisiz</option>${C.map(c=>`<option value="${esc(c.id)}" ${x.kat===c.id?"selected":""}>${esc(c.ad)}</option>`).join("")}</select>`}
const sz=n=>n>1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB";
const kSel=k=>`<select class="st st-${k.durum==="okunuyor"?"devam":k.durum==="bitti"?"bitti":"yapilacak"}" data-kst="${esc(k.id)}" aria-label="Durum: ${esc(k.ad)}">${Object.entries(KD).map(([v,t])=>`<option value="${v}" ${k.durum===v?"selected":""}>${t}</option>`).join("")}</select>`;
const bSel=b=>`<select class="st st-${b.durum==="okunuyor"?"devam":b.durum==="bitti"?"bitti":"yapilacak"}" data-bst="${esc(b.id)}" aria-label="Durum: ${esc(b.ad)}">${Object.entries(KD).map(([v,t])=>`<option value="${v}" ${b.durum===v?"selected":""}>${t}</option>`).join("")}</select>`;
function simdi(K){K=K||S.kitaplar||[];const t=today();const on=K.filter(k=>k.durum==="okunuyor");if(on.length)return on;
  const p=K.find(k=>k.durum==="sirada"&&k.ps&&k.ps<=t&&(!k.pe||k.pe>=t))||K.filter(k=>k.durum==="sirada"&&k.ps&&k.ps>t).sort((a,b)=>a.ps<b.ps?-1:1)[0];return p?[p]:[]}
function kCard(k){const pct=k.sayfa?Math.min(100,Math.round((k.kalan||0)/k.sayfa*100)):0;const b=k.belge&&bBy(k.belge);
  return `<div class="now"><div class="now-h"><div><b>${esc(k.ad)}</b><span class="muted">${esc(k.yazar||"")}</span></div>${kSel(k)}</div>
   ${k.ps?`<div class="muted" style="font-size:13px">Plan: ${esc(fmtS(k.ps))}${k.pe?" – "+esc(fmtS(k.pe)):""}${k.pe&&k.durum!=="bitti"?` · ${diff(k.pe)>=0?diff(k.pe)+" gün kaldı":-diff(k.pe)+" gün gecikti"}`:""}</div>`:""}
   <div class="prog" style="--c:${RENK.lacivert}"><i style="width:${pct}%"></i></div>
   <div class="row" style="align-items:center"><label class="f" style="flex:0 1 130px">Kaldığım sayfa<input type="number" min="0" data-kf="kalan" data-id="${esc(k.id)}" value="${k.kalan||""}"></label><label class="f" style="flex:0 1 130px">Toplam sayfa<input type="number" min="0" data-kf="sayfa" data-id="${esc(k.id)}" value="${k.sayfa||""}"></label>
    <span class="muted" style="font-size:13px">${k.sayfa?`%${pct}`:"Sayfa sayısını yazınca ilerleme görünür."}</span>
    <span style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap">${b?`<a class="btn" href="#oku-${esc(b.id)}">PDF'i aç</a>`:`<label class="btn">PDF ekle<input type="file" accept="application/pdf" hidden data-up-kitap="${esc(k.id)}"></label>`}</span></div></div>`}
let DL=[],DPAN=false;
function okIcerik(){migrate();if(okAta())setTimeout(save);const K=okK(),B=okB();const q=okQ.trim().toLocaleLowerCase("tr");const m=s=>!q||String(s||"").toLocaleLowerCase("tr").includes(q);
  const dn=K.filter(k=>k.durum==="bitti").length;
  const head=`<div class="row" style="justify-content:space-between;align-items:center"><div class="seg" role="group" aria-label="Görünüm"><button type="button" data-ot="kitap" aria-pressed="${okTab==="kitap"}">Kitaplar <small>${K.length}</small></button><button type="button" data-ot="belge" aria-pressed="${okTab==="belge"}">Belgeler <small>${B.length}</small></button></div>
   <div class="search" style="flex:1;max-width:420px"><input id="ok-q" type="search" placeholder="${okTab==="kitap"?"Kitap ya da yazar ara":"Belge, yazar ya da not ara"}" value="${esc(okQ)}" aria-label="Ara"></div></div>`;
  let body="";
  if(okTab==="kitap"){const now=simdi(K).filter(k=>k.is===okIs);
    const L=K.filter(k=>(okF==="hepsi"||k.durum===okF)&&(m(k.ad)||m(k.yazar)||m(k.not)));
    const A={};L.forEach(k=>(A[k.asama||0]=A[k.asama||0]||[]).push(k));
    const curA=now[0]&&now[0].asama;
    body=`${now.length?`<div class="card"><h2>Şimdi okunan</h2><div style="display:flex;flex-direction:column;gap:12px">${now.map(kCard).join("")}</div></div>`:""}
    <div class="card"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><h2 style="margin:0">Okuma planı <small>${dn}/${K.length} bitti</small></h2><div class="seg" role="group" aria-label="Süz">${[["hepsi","Hepsi"],["sirada","Sırada"],["okunuyor","Okunuyor"],["bitti","Bitti"]].map(([k,t])=>`<button type="button" data-okf="${k}" aria-pressed="${okF===k}">${t}</button>`).join("")}</div></div>
    ${K.length?"":`<div class="empty">Henüz kitap yok. Aşağıdan okuma listene kitap ekle.</div>`}
    ${K.length?`<div class="seg" role="group" aria-label="Gruplama" style="margin-bottom:12px"><button type="button" data-okg="asama" aria-pressed="${okG==="asama"}">Aşamalar</button><button type="button" data-okg="kat" aria-pressed="${okG==="kat"}">Kategoriler</button></div>`:""}
    ${(()=>{let G;if(okG==="asama"){G=Object.keys(A).sort((a,b)=>a-b).map(a=>({key:"a"+a,ad:+a?a+". Aşama":"Diğer",ust:"Okuma planı",g:+a?String(a):"·",renk:RENK[ARENK[+a]||"gri"],items:A[a]}))}
      else{G=kats("kitap").map(c=>({key:c.id,ad:c.ad,ust:"Kategori",g:harf(c.ad),renk:RENK[c.renk]||RENK.lacivert,items:L.filter(k=>k.kat===c.id)}));const u=L.filter(k=>!k.kat||!katBy(k.kat));if(u.length||!G.length)G.push({key:"_",ad:"Kategorisiz",ust:"Henüz ayrılmamış",g:"…",renk:RENK.gri,items:u})}
      if(okAc.kitap===undefined)okAc.kitap=okG==="asama"?"a"+(curA||1):null;
      const g=(q||okF!=="hepsi")&&!G.some(x=>x.key===okAc.kitap)?null:G.find(x=>x.key===okAc.kitap);
      return kCardsHTML(G,"kitap","kitap","bitti")+(g?`<div class="kpan" style="--c:${g.renk}">${katPanelHead(g,"kitap")}<div class="ktab" role="table">${g.items.length?g.items.map(kRow).join(""):`<div class="empty">${okG==="kat"?"Bu kategoride kitap yok. Kategoriler görünümünde her kitabın satırındaki seçiciden kategori verebilirsin.":"Bu süzgece uyan kitap yok."}</div>`}</div></div>`
        :(q||okF!=="hepsi")?`<div class="ktab" role="table">${L.map(kRow).join("")||`<div class="empty">Aramaya uyan kitap yok.</div>`}</div>`:"")})()}
    <details style="margin-top:12px"><summary class="btn">Kitap ekle</summary><form id="f-kitap" style="margin-top:10px;display:flex;flex-direction:column;gap:10px"><div class="row"><label class="f" style="flex-basis:100%">Kitap<input name="ad" required></label><label class="f">Yazar<input name="yazar"></label><label class="f">Aşama<select name="asama">${[1,2,3,4,5].map(i=>`<option value="${i}">${i}. Aşama</option>`).join("")}<option value="0">Diğer</option></select></label><label class="f">Tür<input name="tur" list="turler" placeholder="Ana liste"></label>${kats("kitap").length?`<label class="f">Kategori<select name="kat"><option value="">Kategorisiz</option>${kats("kitap").map(c=>`<option value="${esc(c.id)}" ${okAc.kitap===c.id?"selected":""}>${esc(c.ad)}</option>`).join("")}</select></label>`:""}<label class="f">Plan başı<input name="ps" type="date"></label><label class="f">Plan sonu<input name="pe" type="date"></label></div><datalist id="turler">${["Ana liste","Tekrar","Şiir","Başvuru eseri","Roman / anlatı"].map(t=>`<option value="${t}">`).join("")}</datalist><div class="row end"><button class="btn main">Kitabı ekle</button></div></form></details></div>`}
  else{const L=B.filter(b=>m(b.ad)||m(b.yazar)||m(b.tur)||(b.isaretler||[]).some(x=>m(x.not)||m(x.metin)));
    const yerel=B.filter(b=>b.kaynak!=="drive"&&!b.durumDrive&&HERE.has(b.id));setTimeout(scanHere,0);if(driveOn())gisLoad().catch(()=>{});
    body=`${driveOn()&&yerel.length?`<div class="note" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:220px">${yerel.length} belge yalnız bu cihazda duruyor. Telefonundan ve diğer cihazlarından açabilmek için Google Drive'a yükle.</span><button type="button" class="btn main" data-act="bdriveall">Drive'a yükle</button></div>`:""}${driveOn()?"":`<div class="note">PDF'ler şimdilik <b>bu cihazda</b> saklanıyor; notların ve çizimlerin ise hesabına kaydediliyor. Google Drive bağlantısı kurulunca PDF'ler Drive'ındaki "Mecmûa" klasörüne yüklenir ve bütün cihazlarından açılır.</div>`}
    <label class="drop" id="drop"><input type="file" accept="application/pdf" multiple hidden id="up-belge"><span class="drop-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg></span><span class="drop-t"><b>PDF yükle${katBy(okAc.belge)?" · "+esc(katBy(okAc.belge).ad):""}</b><span>Sürükleyip bırak ya da seç: makale, kitap, ders notu</span></span><span class="btn main drop-b">Dosya seç</span></label>
    ${(()=>{const G=kats("belge").map(c=>({key:c.id,ad:c.ad,ust:"Kategori",g:harf(c.ad),renk:RENK[c.renk]||RENK.lacivert,items:L.filter(b=>b.kat===c.id)}));const u=L.filter(b=>!b.kat||!katBy(b.kat));if(u.length||!G.length)G.push({key:"_",ad:"Kategorisiz",ust:"Henüz ayrılmamış",g:"…",renk:RENK.gri,items:u});
      const g=G.find(x=>x.key===okAc.belge);DL=g&&!q?g.items:L;DPAN=!!(g&&!q);
      return (q?"":kCardsHTML(G,"belge","belge","okundu"))+(g&&!q?`<div class="kpan" style="--c:${g.renk}">${katPanelHead(g,"belge")}`:`<h2 class="docs-h">${q?"Arama sonuçları":"Bütün belgeler"} <small>${L.length}</small></h2>`)})()}
    <div class="docs">${DL.length?DL.map(b=>{const pct=b.sayfaSay?Math.round((b.kalinan||1)/b.sayfaSay*100):0;const n=(b.isaretler||[]).length;const k=b.kitap&&kBy(b.kitap);const kc=b.kat&&katBy(b.kat);
      return `<div class="doc"><button type="button" class="doc-more" data-act="bmenu" data-id="${esc(b.id)}" aria-label="Belge seçenekleri" aria-haspopup="true" aria-expanded="false">···</button><div class="doc-menu" id="bm-${esc(b.id)}" hidden><button type="button" data-act="bduz" data-id="${esc(b.id)}">Düzenle</button>${driveOn()&&b.kaynak!=="drive"?`<button type="button" data-act="bdrive" data-id="${esc(b.id)}">Drive'a yükle</button>`:""}<button type="button" class="warn" data-act="bsil" data-id="${esc(b.id)}">Sil</button></div><a class="doc-a" href="#oku-${esc(b.id)}"><span class="doc-ic" aria-hidden="true">PDF</span><span class="doc-t"><b>${esc(b.ad)}</b><small>${esc(b.tur||"")}${b.yazar?" · "+esc(b.yazar):""}${k?" · "+esc(k.ad):""}</small></span></a>${kc&&okAc.belge!==kc.id?`<span class="kat-ch" style="--c:${RENK[kc.renk]||RENK.lacivert}">${esc(kc.ad)}</span>`:""}
       <div class="prog"><i style="width:${pct}%"></i></div>
       <div class="doc-m"><small>${b.sayfaSay?`s. ${b.kalinan||1}/${b.sayfaSay}`:"Henüz açılmadı"} · ${n} işaret · ${esc(sz(b.boyut||0))} · ${b.durumDrive?"Drive'a yükleniyor…":b.kaynak==="drive"?"Drive":HERE.has(b.id)?"Yalnız bu cihazda":"Başka cihazda"}</small>${bSel(b)}</div>
       <form class="f-belge doc-f" id="bf-${esc(b.id)}" hidden data-id="${esc(b.id)}" style="display:flex;flex-direction:column;gap:8px;margin-top:8px"><label class="f">Ad<input name="ad" value="${esc(b.ad)}" required></label><label class="f">Yazar<input name="yazar" value="${esc(b.yazar||"")}"></label><label class="f">Tür<select name="tur">${BTUR.map(t=>`<option ${b.tur===t?"selected":""}>${t}</option>`).join("")}</select></label><label class="f">Kategori${katSel(b,"data-x").replace(' data-x="'+esc(b.id)+'"',' name="kat"')}</label><label class="f">Okuma planındaki kitap<select name="kitap"><option value="">Yok</option>${okK().map(x=>`<option value="${esc(x.id)}" ${b.kitap===x.id?"selected":""}>${esc(x.ad)}</option>`).join("")}</select></label>
        <div class="row end"><button type="button" class="btn quiet" data-act="bduz" data-id="${esc(b.id)}">Vazgeç</button><button class="btn main">Kaydet</button></div></form></div>`}).join(""):`<div class="empty">${q?"Aramaya uyan belge yok.":(DPAN?"Bu kategoride henüz belge yok. Yukarıdan PDF yüklersen doğrudan buraya eklenir; başka bir belgeyi ··· › Düzenle ile buraya taşıyabilirsin.":"Henüz belge yok. Okuyacağın makaleleri ve kitapları PDF olarak yükle.")}</div>`}</div>${DPAN?"</div>":""}`}
  return `<div class="ok-ust"><span>${K.length?`${dn}/${K.length} kitap okundu · `:""}${B.length} belge</span></div>${head}${body}`}
// Eski #okuma adresi: kitaplık artık okuma işinin sayfasında
function vOkuma(){const w=okumaIsi();if(w){location.replace("#is-"+w.id);return ""}
  return band("okuma")+`<div class="wrap"><div class="empty">Kitaplık artık <b>Okuma</b> türündeki işlerin sayfasında. Kitaplarını ve PDF'lerini toplamak için Plan'dan <b>Okuma</b> türünde bir iş aç. <a href="#plan">Plan'a git</a></div></div>`}
function okIsBolum(w){okIs=w.id;return `<section class="okis" aria-label="${esc(w.ad)} kitaplığı">${okIcerik()}</section>`}
function okBugun(){const now=simdi(),B=(S.belgeler||[]).filter(b=>b.durum==="okunuyor").slice(0,3);if(!now.length&&!B.length)return "";
  return `<div class="card"><div class="grp-h" style="padding-top:0"><span class="dot" style="--c:${RENK.lacivert}"></span><a href="#is-${esc((okumaIsi()||{}).id||"plan")}">Okuma</a><small>günde 25 dk</small></div>
   ${now.map(k=>`<a class="ext" href="${k.belge?"#oku-"+esc(k.belge):"#is-"+esc(k.is||"")}"><span class="dot" style="--c:${RENK.lacivert}"></span><span><b>${esc(k.ad)}</b><small>${esc(k.yazar||"")}${k.sayfa?` · s. ${k.kalan||0}/${k.sayfa}`:""}${k.durum==="sirada"?" · bugün başlıyor":""}</small></span><span aria-hidden="true">›</span></a>`).join("")}
   ${B.map(b=>`<a class="ext" href="#oku-${esc(b.id)}"><span class="dot" style="--c:${RENK.mor}"></span><span><b>${esc(b.ad)}</b><small>${esc(b.tur||"")}${b.sayfaSay?` · s. ${b.kalinan||1}/${b.sayfaSay}`:""}</small></span><span aria-hidden="true">›</span></a>`).join("")}</div>`}
function setK(k,v){const was=k.durum;k.durum=v;k.son=nowISO();if(v==="okunuyor"&&!k.baslama)k.baslama=today();if(v==="bitti"){k.bitis=nowISO();if(k.sayfa)k.kalan=k.sayfa}else k.bitis="";save();render();if(v==="bitti"&&was!=="bitti")toast(`${k.ad} bitti · Arşiv'e geçti`)}
function setB(b,v){b.durum=v;b.bitis=v==="bitti"?nowISO():"";save();if(route==="okuma"||route==="is")render();if(v==="bitti")toast("Belge okundu · Arşiv'e geçti")}
document.addEventListener("change",e=>{const t=e.target;
  if(t.dataset.kst){const k=kBy(t.dataset.kst);if(k)setK(k,t.value)}
  else if(t.dataset.kkat){const k=kBy(t.dataset.kkat);if(k){k.kat=t.value;save();render();toast(t.value?`${k.ad} → ${katBy(t.value).ad}`:"Kategori kaldırıldı")}}
  else if(t.dataset.bst){const b=bBy(t.dataset.bst);if(b)setB(b,t.value)}
  else if(t.dataset.kf){const k=kBy(t.dataset.id);if(k){k[t.dataset.kf]=Math.max(0,+t.value||0);k.son=nowISO();if(t.dataset.kf==="kalan"&&k.kalan>0&&k.durum==="sirada"){k.durum="okunuyor";k.baslama=k.baslama||today()}save();render()}}
  else if(t.id==="up-belge"){addFiles(t.files,{kat:katBy(okAc.belge)?okAc.belge:""});t.value=""}
  else if(t.dataset.upKitap){const k=kBy(t.dataset.upKitap);addFiles(t.files,{tur:"Kitap",kitap:t.dataset.upKitap});t.value=""}});
document.addEventListener("toggle",e=>{const d=e.target;if(d.classList&&d.classList.contains("asm")){if(!okOpen)okOpen=new Set([...document.querySelectorAll("details.asm[open]")].map(x=>+x.dataset.asm));d.open?okOpen.add(+d.dataset.asm):okOpen.delete(+d.dataset.asm)}},true);
document.addEventListener("click",e=>{if(!e.target.closest(".doc-menu,.doc-more"))document.querySelectorAll(".doc-menu:not([hidden])").forEach(x=>x.hidden=true)},true);
document.addEventListener("click",e=>{const ot=e.target.closest("[data-ot]");if(ot){okTab=ot.dataset.ot;render();return}
  const of=e.target.closest("[data-okf]");if(of){okF=of.dataset.okf;render();return}
  const og=e.target.closest("[data-okg]");if(og){okG=og.dataset.okg;okAc.kitap=undefined;katYeni=false;render();return}
  const kc=e.target.closest("[data-kac]");if(kc){const t=okTab;okAc[t]=okAc[t]===kc.dataset.kac?null:kc.dataset.kac;render();const p=document.querySelector(".kpan");if(p&&okAc[t])p.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"});return}
  const a=e.target.closest("[data-act]");if(!a)return;
  if(a.dataset.act==="kyeni"){katYeni=okTab;render();const i=document.querySelector("#f-kat input[name=ad]");if(i)i.focus();return}
  if(a.dataset.act==="kvaz"){katYeni=false;render();return}
  if(a.dataset.act==="kduz"){const f=$("f-katduz");if(f){f.hidden=!f.hidden;if(!f.hidden)f.querySelector("input").focus()}return}
  if(a.dataset.act==="ksil"){const c=katBy(a.dataset.id);if(!c)return;if(!a.dataset.ok){a.dataset.ok="1";a.textContent="Silmek için tekrar bas";setTimeout(()=>{if(a.isConnected){delete a.dataset.ok;a.textContent="Kategoriyi sil"}},3000);return}
    S.kategoriler=S.kategoriler.filter(x=>x.id!==c.id);[...(S.kitaplar||[]),...(S.belgeler||[])].forEach(x=>{if(x.kat===c.id)x.kat=""});okAc[okTab]=null;save();render();toast(`${c.ad} kategorisi silindi`);return}
  if(a.dataset.act==="bmenu"){const m=$("bm-"+a.dataset.id);const was=m&&!m.hidden;document.querySelectorAll(".doc-menu").forEach(x=>x.hidden=true);document.querySelectorAll(".doc-more").forEach(x=>x.setAttribute("aria-expanded","false"));if(m&&!was){m.hidden=false;a.setAttribute("aria-expanded","true")}return}
  if(a.dataset.act==="bduz"){const f=$("bf-"+a.dataset.id);if(f){f.hidden=!f.hidden;if(!f.hidden){const i=f.querySelector("input");if(i)i.focus()}}const m=$("bm-"+a.dataset.id);if(m)m.hidden=true;return}
  if(a.dataset.act==="bsil"){const b=bBy(a.dataset.id);if(!b)return;if(!a.dataset.ok){a.dataset.ok="1";a.textContent="Silmek için tekrar bas";e.stopPropagation();setTimeout(()=>{if(a.isConnected){delete a.dataset.ok;a.textContent="Sil"}},3000);return}
    S.belgeler=S.belgeler.filter(x=>x.id!==b.id);(S.kitaplar||[]).forEach(k=>{if(k.belge===b.id)k.belge=""});IDB.del(fkey(b.id));if(b.driveId)driveDelete(b.driveId);save();render();toast("Belge silindi")}
  if(a.dataset.act==="bdriveall"){const L=(S.belgeler||[]).filter(b=>b.kaynak!=="drive"&&HERE.has(b.id));a.disabled=true;
    driveToken().then(async()=>{let n=0;for(const b of L){const f=await IDB.get(fkey(b.id));if(f&&await toDrive(b,f))n++}toast(n?`${n} belge Drive'a yüklendi`:"Yüklenemedi")}).catch(()=>{a.disabled=false;toast("Drive izni alınamadı")})}
  if(a.dataset.act==="bdrive"){const b=bBy(a.dataset.id);if(b)IDB.get(fkey(b.id)).then(f=>{if(f)toDrive(b,f);else toast("PDF bu cihazda yok")})}});
document.addEventListener("submit",e=>{const f=e.target;
  if(f.id==="f-kitap"){e.preventDefault();const d=Object.fromEntries(new FormData(f).entries());const K=S.kitaplar;const as=+d.asama||0;const mx=okK().filter(k=>k.asama===as).reduce((x,k)=>Math.max(x,+k.sira||0),0);
    K.push({id:uid(),sira:Math.floor(mx)+1,ad:d.ad.trim(),yazar:(d.yazar||"").trim(),asama:as,tur:(d.tur||"Ana liste").trim(),ps:d.ps||"",pe:d.pe||"",kat:d.kat||"",not:"",durum:"sirada",sayfa:0,kalan:0,baslama:"",bitis:"",belge:"",is:okIs||((okumaIsi()||{}).id||"")});
    K.sort((a,b)=>(a.asama||9)-(b.asama||9)||(+a.sira)-(+b.sira));save();render();toast("Kitap eklendi")}
  if(f.id==="f-kat"){e.preventDefault();const d=Object.fromEntries(new FormData(f).entries());const ad=(d.ad||"").trim();if(!ad)return;
    if(kats(okTab).some(c=>c.ad.toLocaleLowerCase("tr")===ad.toLocaleLowerCase("tr"))){toast("Bu adda bir kategori zaten var");return}
    const c={id:uid(),ad,renk:d.renk||"lacivert",tip:okTab,is:okIs};S.kategoriler.push(c);katYeni=false;okAc[okTab]=c.id;save();render();toast(`${ad} kategorisi eklendi`);return}
  if(f.id==="f-katduz"){e.preventDefault();const c=katBy(f.dataset.id);if(!c)return;const d=Object.fromEntries(new FormData(f).entries());c.ad=(d.ad||"").trim()||c.ad;c.renk=d.renk||c.renk;save();render();toast("Kaydedildi");return}
  if(f.classList.contains("f-belge")){e.preventDefault();const b=bBy(f.dataset.id);if(!b)return;const d=Object.fromEntries(new FormData(f).entries());
    Object.assign(b,{ad:d.ad.trim(),yazar:(d.yazar||"").trim(),tur:d.tur,kat:d.kat||""});(S.kitaplar||[]).forEach(k=>{if(k.belge===b.id&&k.id!==d.kitap)k.belge=""});b.kitap=d.kitap||"";if(d.kitap){const k=kBy(d.kitap);if(k)k.belge=b.id}save();render();toast("Kaydedildi")}});
let okqT=null;document.addEventListener("input",e=>{if(e.target.id==="ok-q"){okQ=e.target.value;clearTimeout(okqT);okqT=setTimeout(()=>{const p=e.target.selectionStart;render();const n=$("ok-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},250)}});
document.addEventListener("dragover",e=>{const d=e.target.closest&&e.target.closest("#drop");if(d){e.preventDefault();d.classList.add("on")}});
document.addEventListener("dragleave",e=>{const d=e.target.closest&&e.target.closest("#drop");if(d)d.classList.remove("on")});
document.addEventListener("drop",e=>{const d=e.target.closest&&e.target.closest("#drop");if(d){e.preventDefault();d.classList.remove("on");addFiles(e.dataTransfer.files,{kat:okTab==="belge"&&katBy(okAc.belge)?okAc.belge:""})}});

// --- Okuyucu
const PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
let pdfP=null;function pdfLoad(){return pdfP||(pdfP=new Promise((ok,no)=>{if(window.pdfjsLib)return ok(window.pdfjsLib);const e=document.createElement("script");e.src=PDFJS+"pdf.min.js";e.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.js";ok(pdfjsLib)};e.onerror=()=>{pdfP=null;no(new Error("pdfjs"))};document.head.appendChild(e)}))}
const KAGIT={gunduz:"Gündüz",sepya:"Sepya",gece:"Gece"};
const darkOn=()=>{const r=document.documentElement.getAttribute("data-theme");return r==="dark"||(r!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)};
const kagit=()=>{const v=ls.get("mecmua-kagit");return KAGIT[v]?v:(darkOn()?"gece":"gunduz")};
const R={b:null,doc:null,scale:1,fit:true,pages:[],io:null,cur:1,renk:"sari",focus:null};
function vOku(){const b=bBy(arg);if(!b)return `<div class="wrap"><div class="empty">Belge bulunamadı. <a href="#plan">Plan'a dön</a></div></div>`;
  const n=(b.isaretler||[]).length;
  return `<div class="rd" id="rd" data-kagit="${kagit()}"><div class="rd-bar"><a class="btn quiet rd-back" href="#is-${esc(b.is||"")}" aria-label="${esc((isBy(b.is)||{ad:"Kitaplık"}).ad)} kitaplığına dön">‹ ${esc((isBy(b.is)||{ad:"Kitaplık"}).ad)}</a><b class="rd-t" title="${esc(b.ad)}">${esc(b.ad)}</b>
   <span class="rd-pg"><input id="rd-p" type="number" min="1" value="${b.kalinan||1}" aria-label="Sayfa"><span>/ <span id="rd-n">${b.sayfaSay||"…"}</span></span></span>
   <button type="button" class="btn sec rd-kg" data-act="kagit" aria-label="Kâğıt tonu: ${KAGIT[kagit()]}"><span class="kg-dot" aria-hidden="true"></span>${KAGIT[kagit()]}</button>
   <button type="button" class="btn sec rd-nt" data-act="rdpanel" aria-expanded="true">Notlar <span class="nt-c" id="rd-nc">${n}</span></button></div>
   <div class="rd-main"><div class="rd-pages" id="rd-pages"><div class="empty" id="rd-msg">PDF açılıyor…</div></div><aside class="rd-side" id="rd-side"></aside></div>
   <div class="rd-pop" id="rd-pop" role="toolbar" aria-label="Seçimi işaretle" hidden>${RENKLER.map(([k,c,t])=>`<button type="button" class="rc" data-mk="vurgu" data-r="${k}" style="--rc:${c}" aria-label="${t} vurgula" title="${t} vurgula"></button>`).join("")}<span class="rp-s"></span><button type="button" class="rp" data-mk="alti" aria-label="Altını çiz" title="Altını çiz"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14"/></svg></button><button type="button" class="rp" data-mk="not" aria-label="Not ekle" title="Not ekle"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 8v6M9 11h6"/></svg></button></div></div>`}
async function okuInit(id,focus){const b=bBy(id);if(!b)return;b.son=nowISO();R.b=b;R.focus=focus||null;R.pages=[];if(R.io)R.io.disconnect();
  const msg=t=>{const e=$("rd-msg");if(e)e.innerHTML=t};drawSide();
  let lib;try{lib=await pdfLoad()}catch(e){msg("PDF okuyucu yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.");return}
  if(driveOn()&&b.driveId)gisLoad().catch(()=>{});
  let f=null,hata=false;try{f=await getPdf(b)}catch(e){hata=true}
  if(R.b!==b)return;
  if(f==="izin"||(!f&&b.driveId&&hata)){msg(`<b>Bu PDF Google Drive'ında.</b><br>${hata?"Drive'dan indirilemedi. Bağlantını kontrol edip yeniden dene.":"Bu cihazda ilk kez açıyorsun; Drive'dan indirmek için Google hesabına izin vermen gerekiyor."}<br><button type="button" class="btn main" id="rd-drive" style="margin-top:10px">Drive'dan getir</button>`);
    const d=$("rd-drive");if(d)d.onclick=async()=>{d.disabled=true;d.textContent="İndiriliyor…";try{const x=await getPdf(b,true);if(x&&x!=="izin"){okuInit(b.id,focus);return}}catch(e){}
      d.disabled=false;d.textContent="Yeniden dene";toast("Drive'a bağlanılamadı. Açılan Google penceresinde izin verdiğinden emin ol.")};return}
  if(!f){msg(`<b>Bu PDF bu cihazda yok.</b><br>PDF, yüklendiği cihazda duruyor ve Google Drive'a yüklenmemiş. O cihazda Okumalarım › Belgeler'de belgenin <b>···</b> menüsünden <b>Drive'a yükle</b>'yi seç; sonra her cihazdan açılır.<br>Dosya bu cihazda da varsa buradan seçebilirsin; notların ve çizimlerin korunur.<br><label class="btn" style="margin-top:10px">PDF seç<input type="file" accept="application/pdf" hidden id="rd-re"></label>`);
    const i=$("rd-re");if(i)i.onchange=async()=>{const x=i.files[0];if(!x)return;await IDB.put(fkey(b.id),x);HERE.add(b.id);if(driveOn()&&!b.driveId)toDrive(b,x);okuInit(b.id)};return}
  try{R.doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise}catch(e){msg("PDF açılamadı; dosya bozuk olabilir.");return}
  if(R.b!==b)return;
  if(b.sayfaSay!==R.doc.numPages){b.sayfaSay=R.doc.numPages;save()}
  if(b.durum==="sirada"){b.durum="okunuyor";save()}
  $("rd-n").textContent=b.sayfaSay;layout()}
async function layout(){const b=R.b,doc=R.doc;if(!doc)return;const box=$("rd-pages");if(!box)return;
  const p1=await doc.getPage(1);const v1=p1.getViewport({scale:1});
  if(R.fit)R.scale=Math.max(.4,Math.min(2.2,(Math.min(box.clientWidth-24,780))/v1.width));
  box.innerHTML="";R.pages=[];if(R.io)R.io.disconnect();
  R.io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)drawPage(+en.target.dataset.p)}),{root:box,rootMargin:"900px 0px"});
  for(let i=1;i<=doc.numPages;i++){const d=document.createElement("div");d.className="pg";d.dataset.p=i;d.style.width=v1.width*R.scale+"px";d.style.height=v1.height*R.scale+"px";d.innerHTML=`<span class="pg-n">${i}</span>`;box.appendChild(d);R.pages[i]={el:d,done:false};R.io.observe(d)}
  const tgt=R.focus&&(b.isaretler||[]).find(x=>x.id===R.focus);const go=tgt?tgt.p:(b.kalinan||1);
  requestAnimationFrame(()=>{gotoP(go,tgt);if(tgt)focusMark(tgt.id)})}
async function drawPage(i){const P=R.pages[i];if(!P||P.done)return;P.done=true;const page=await R.doc.getPage(i);const v=page.getViewport({scale:R.scale});const el=P.el;
  el.style.width=v.width+"px";el.style.height=v.height+"px";
  const c=document.createElement("canvas");const dpr=Math.min(2,window.devicePixelRatio||1);c.width=Math.floor(v.width*dpr);c.height=Math.floor(v.height*dpr);c.style.width=v.width+"px";c.style.height=v.height+"px";
  const tl=document.createElement("div");tl.className="textLayer";tl.style.setProperty("--scale-factor",R.scale);
  const ml=document.createElement("div");ml.className="mkl";
  el.innerHTML="";el.append(c,ml,tl);
  await page.render({canvasContext:c.getContext("2d"),viewport:v,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null}).promise;
  try{const tc=await page.getTextContent();const task=pdfjsLib.renderTextLayer({textContentSource:tc,container:tl,viewport:v,textDivs:[]});await task.promise}catch(e){}
  drawMarks(i)}
function drawMarks(i){const P=R.pages[i];if(!P)return;const ml=P.el.querySelector(".mkl");if(!ml)return;
  ml.innerHTML=(R.b.isaretler||[]).filter(x=>x.p===i&&x.rects&&x.rects.length).map(x=>{const c=(RENKLER.find(r=>r[0]===x.renk)||RENKLER[0])[1];
    return x.rects.map(r=>`<span class="mk ${x.tip==="alti"?"u":"h"}${x.not?" n":""}" data-mid="${esc(x.id)}" style="left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%;--mc:${c}" title="${esc(x.not||"")}"></span>`).join("")}).join("")}
function gotoP(p,mk){const P=R.pages[p];const box=$("rd-pages");if(!P||!box)return;let y=P.el.offsetTop-8;if(mk&&mk.rects&&mk.rects[0])y+=mk.rects[0][1]*P.el.offsetHeight-80;box.scrollTop=Math.max(0,y)}
function curPage(){const box=$("rd-pages");if(!box||!R.pages.length)return 1;const mid=box.scrollTop+box.clientHeight/3;let best=1;for(let i=1;i<R.pages.length;i++){if(R.pages[i].el.offsetTop<=mid)best=i;else break}return best}
let rdT=null;document.addEventListener("scroll",e=>{if(e.target.id!=="rd-pages")return;clearTimeout(rdT);rdT=setTimeout(()=>{const p=curPage();R.cur=p;const i=$("rd-p");if(i&&document.activeElement!==i)i.value=p;if(R.b&&R.b.kalinan!==p){R.b.kalinan=p;R.b.son=nowISO();save()}},250);hidePop()},true);
function drawSide(){const s=$("rd-side");if(!s||!R.b)return;const nc=$("rd-nc");if(nc)nc.textContent=(R.b.isaretler||[]).length;const L=(R.b.isaretler||[]).slice().sort((a,b)=>a.p-b.p||((a.rects&&a.rects[0]||[0,0])[1])-((b.rects&&b.rects[0]||[0,0])[1]));
  s.innerHTML=`<div class="rd-sh"><b>Notlar ve işaretler</b><small>${L.length}</small><button type="button" class="btn quiet" data-act="pnot">+ Sayfa notu</button></div>
  ${L.length?L.map(x=>{const c=(RENKLER.find(r=>r[0]===x.renk)||RENKLER[0])[1];return `<div class="ni" id="ni-${esc(x.id)}" style="--mc:${c}"><div class="ni-h"><button type="button" class="ni-p" data-go="${esc(x.id)}">s. ${x.p}</button><span class="muted">${x.tip==="alti"?"Altı çizili":x.tip==="not"?"Sayfa notu":"Vurgu"}</span><button type="button" class="ni-del" data-act="msil" data-id="${esc(x.id)}" aria-label="İşareti sil" title="Sil"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/></svg><span>Emin misin?</span></button></div>
   ${x.metin?`<blockquote>${esc(x.metin.length>320?x.metin.slice(0,320)+"…":x.metin)}</blockquote>`:""}<textarea data-mnot="${esc(x.id)}" rows="2" placeholder="Notun…">${esc(x.not||"")}</textarea></div>`}).join(""):`<div class="empty" style="padding:16px">Metni seçip renklerden birine bas: çizilir. Altını çizmek ya da not eklemek için de seçimden sonra açılan küçük menüyü kullan.</div>`}`}
function focusMark(id){const e=$("ni-"+id);if(!e)return;document.querySelectorAll(".ni.on").forEach(x=>x.classList.remove("on"));e.classList.add("on");e.scrollIntoView({block:"nearest",behavior:"smooth"});const ta=e.querySelector("textarea");if(ta)setTimeout(()=>ta.focus({preventScroll:true}),150);const rd=$("rd");if(rd)rd.classList.add("side-on")}
// Seçimden işaret
let selInfo=null;
function readSel(){const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return null;const rg=sel.getRangeAt(0);const pg=(rg.commonAncestorContainer.nodeType===1?rg.commonAncestorContainer:rg.commonAncestorContainer.parentElement).closest(".pg");
  const startPg=(rg.startContainer.nodeType===1?rg.startContainer:rg.startContainer.parentElement).closest(".pg");const P=pg||startPg;if(!P||!$("rd-pages").contains(P))return null;
  const pr=P.getBoundingClientRect();let rs=[...rg.getClientRects()].filter(r=>r.width>1&&r.height>1&&r.bottom>pr.top&&r.top<pr.bottom);
  const lines=[];rs.sort((a,b)=>a.top-b.top||a.left-b.left).forEach(r=>{const l=lines.find(x=>Math.abs(x.top-r.top)<r.height*.5);if(l){l.left=Math.min(l.left,r.left);l.right=Math.max(l.right,r.right);l.bottom=Math.max(l.bottom,r.bottom)}else lines.push({top:r.top,left:r.left,right:r.right,bottom:r.bottom})});
  const rects=lines.map(l=>[(l.left-pr.left)/pr.width,(l.top-pr.top)/pr.height,(l.right-l.left)/pr.width,(l.bottom-l.top)/pr.height].map(n=>Math.round(Math.max(0,n)*10000)/10000));
  const txt=sel.toString().replace(/\s+/g," ").trim();if(!rects.length||!txt)return null;return{p:+P.dataset.p,rects,metin:txt,first:lines[0],last:lines[lines.length-1]}}
function hidePop(){const p=$("rd-pop");if(p)p.hidden=true;selInfo=null}
function addMark(tip,renk,info){info=info||selInfo;if(!info||!R.b)return;const x={id:uid(),p:info.p,rects:info.rects,renk:renk||R.renk,tip,metin:info.metin,not:"",zaman:nowISO()};
  R.b.isaretler=R.b.isaretler||[];R.b.isaretler.push(x);if(tip==="not")x.tip="vurgu";save();drawMarks(x.p);drawSide();try{getSelection().removeAllRanges()}catch(e){}hidePop();if(tip==="not")focusMark(x.id);return x}
document.addEventListener("mouseup",e=>{if(route!=="oku"||!e.target.closest||!e.target.closest("#rd-pages"))return;setTimeout(()=>{const info=readSel();if(!info){hidePop();return}
  showPop(info)},10)});
document.addEventListener("touchend",e=>{if(route!=="oku"||!e.target.closest||!e.target.closest("#rd-pages"))return;setTimeout(()=>{const info=readSel();if(info)showPop(info)},350)});
document.addEventListener("selectionchange",()=>{if(route!=="oku")return;const s=getSelection();if(!s||s.isCollapsed){const p=$("rd-pop");if(p&&!p.hidden&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#rd-pop")))setTimeout(()=>{const t=getSelection();if(!t||t.isCollapsed)hidePop()},150)}});
function showPop(info){selInfo=info;const p=$("rd-pop");p.hidden=false;const f=info.first,W=p.offsetWidth||240,H=p.offsetHeight||40;const x=(info.first.left+info.first.right)/2;
  let top=f.top-H-8;if(top<60)top=info.last.bottom+8;p.style.left=Math.max(12,Math.min(x-W/2,innerWidth-W-12))+"px";p.style.top=top+"px"}
document.addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("#rd-pop"))e.preventDefault()});
document.addEventListener("click",e=>{if(route!=="oku")return;const t=e.target;
  const mk=t.closest("#rd-pop [data-mk]");if(mk){addMark(mk.dataset.mk,mk.dataset.r||R.renk);return}
  const m=t.closest(".mk");if(m){focusMark(m.dataset.mid);return}
  const go=t.closest("[data-go]");if(go){const x=(R.b.isaretler||[]).find(y=>y.id===go.dataset.go);if(x){gotoP(x.p,x);focusMark(x.id)}return}
  const a=t.closest("[data-act]");if(!a)return;
  if(a.dataset.act==="msil"){const x=(R.b.isaretler||[]).find(y=>y.id===a.dataset.id);if(!x)return;if(!a.dataset.ok){a.dataset.ok="1";a.classList.add("ask");setTimeout(()=>{if(a.isConnected){delete a.dataset.ok;a.classList.remove("ask")}},3000);return}
    R.b.isaretler=R.b.isaretler.filter(y=>y!==x);save();drawMarks(x.p);drawSide()}
  if(a.dataset.act==="pnot"){const x={id:uid(),p:curPage(),rects:[],renk:"mavi",tip:"not",metin:"",not:"",zaman:nowISO()};R.b.isaretler=R.b.isaretler||[];R.b.isaretler.push(x);save();drawSide();focusMark(x.id)}
  if(a.dataset.act==="rdpanel"){const rd=$("rd");const wide=matchMedia("(min-width:1001px)").matches;if(wide){rd.classList.toggle("side-off");a.setAttribute("aria-expanded",!rd.classList.contains("side-off"))}else{rd.classList.toggle("side-on");a.setAttribute("aria-expanded",rd.classList.contains("side-on"))}if(wide&&R.fit&&R.doc){const p=curPage();setTimeout(()=>layout().then(()=>gotoP(p)),50)}}
  if(a.dataset.act==="kagit"){const o=["gunduz","sepya","gece"];const v=o[(o.indexOf(kagit())+1)%3];ls.set("mecmua-kagit",v);$("rd").dataset.kagit=v;a.lastChild.textContent=KAGIT[v];a.setAttribute("aria-label","Kâğıt tonu: "+KAGIT[v])}});
let mnT=null;document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.mnot&&R.b){const x=(R.b.isaretler||[]).find(y=>y.id===t.dataset.mnot);if(x){x.not=t.value;clearTimeout(mnT);mnT=setTimeout(()=>{save();drawMarks(x.p)},600)}}});
document.addEventListener("change",e=>{if(e.target.id==="rd-p"){const n=Math.max(1,Math.min(R.doc?R.doc.numPages:1,+e.target.value||1));gotoP(n)}});
addEventListener("resize",()=>{if(route==="oku"&&R.fit&&R.doc){clearTimeout(rdT);rdT=setTimeout(()=>{const p=curPage();layout().then(()=>gotoP(p))},300)}});
