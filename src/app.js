(function(){
"use strict";
// ===== Mecmûa · Berkay Akıner'in kişisel planlama ve arşiv sitesi =====
// Hesap: Silsiletü'l-Lisan ile aynı Firebase projesi (aynı kullanıcı adı ve şifre).
// Veri: Firestore mecmua/{uid} belgesi (yalnız sahibin hesabı okuyup yazabilir).
const OWNERS=["berkayakiner.tr@gmail.com"];
const ALIAS={"berkay":"berkayakiner.tr@gmail.com"};
const SILSILE="https://silsiletullisan.netlify.app/";
const CFG=window.FIREBASE_CONFIG||null;
const VK="mecmua-veri",TK="mecmua-zaman",UK="mecmua-uid",AK="mecmua-arapca",LK="mecmua-son-is";

const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,"0");
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const P=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const today=()=>iso(new Date());
const addD=(s,n)=>{const d=P(s);d.setDate(d.getDate()+n);return iso(d)};
const monday=s=>{const d=P(s);const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return iso(d)};
const MON=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const WD=["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const fmt=s=>{const d=P(s);return `${d.getDate()} ${MON[d.getMonth()]} ${WD[d.getDay()]}`};
const fmtS=s=>{const d=P(s);return `${d.getDate()} ${MON[d.getMonth()]}`};
const diff=s=>Math.round((P(s)-P(today()))/864e5);
const rel=s=>{const n=diff(s);return n===0?"Bugün":n===1?"Yarın":n===-1?"Dün":n>0?`${n} gün sonra`:`${-n} gün önce`};
const ext=h=>/^https?:/.test(h||"");
const lnk=h=>ext(h)?`href="${esc(h)}" target="_blank" rel="noopener"`:`href="${esc(h)}"`;

// --- Kalıplar ve renkler
const KALIP={
  dis:{ad:"Dış site",d:"Kendi sitesi olan iş; tıklayınca oraya gider."},
  program:{ad:"Program",d:"Gün gün plan; her görevin alt çalışmaları."},
  liste:{ad:"Liste ve tekrar",d:"Maddeler, aşamalar ve aralıklı tekrar."},
  okuma:{ad:"Okuma",d:"Kitap ya da makale listesi, sayfa takibi, notlar."},
  odev:{ad:"Ödev ve teslim",d:"Ödevler, son tarihler, durum."},
  serbest:{ad:"Serbest",d:"Notlar, bağlantılar, görevler."}
};
// Sürüm 14: sıcak kâğıt paletine uygun, daha ağırbaşlı tonlar
const RENK={zumrut:"#2f7d5b",lacivert:"#3a5a9b",bordo:"#8e2b3c",mor:"#6e4f9e",kehribar:"#b06f17",turkuaz:"#2a7d8a",gul:"#ad4a70",gri:"#7a7268"};
const DURUM={aktif:"Aktif",beklemede:"Beklemede",bitti:"Bitti"};
const col=w=>RENK[w&&w.renk]||RENK.gri;

// --- Veri
function seedBos(){return{v:1,hedefler:[],isler:[],gorevler:[]}}
// İşi olmayan görevler için "Genel" işi: gerekirse açılır, arşivdeyse yeniden etkinleşir
function genelIs(){let w=S.isler.find(x=>x.id==="genel");if(!w){w={id:"genel",ad:"Genel",kalip:"serbest",durum:"aktif",renk:"gri",hedef:"",url:"",not:"İşi belirtilmeden eklenen görevler burada toplanır.",acik:false,olusma:today()};S.isler.push(w)}else if(w.durum==="bitti")w.durum="aktif";return w}
const ILK_RENK=["lacivert","zumrut","bordo","mor","kehribar","turkuaz","gul"];
function seed(){if(user&&!isOwner(user))return seedBos();const t=today();return{v:1,
  hedefler:[],
  isler:[
    {id:"arapca",ad:"Arapça",kalip:"dis",durum:"aktif",renk:"zumrut",hedef:"",url:SILSILE,acik:false,olusma:t,not:"Silsiletü'l-Lisan: Temhîdî ve Mübtedi kitapları; kelime, metin, dil bilgisi, ödev programı.",tasinacak:""},
    {id:"mesk",ad:"Meşk",kalip:"program",durum:"aktif",renk:"bordo",hedef:"",url:"",acik:false,olusma:t,not:"Bekir Sıtkı Sezgin eserleri ve tevşihlerin ezberi. A günü tevşih, B günü B. Sıtkı Sezgin üslûbu, Pazar tekrar.",tasinacak:""},
    {id:"okuma",ad:"Okuma",kalip:"okuma",durum:"aktif",renk:"lacivert",hedef:"",url:"",acik:false,olusma:t,not:"Yusuf Kaplan'ın 100 kitap listesi. Günde 25 dakika, Pazar telafi, tek seferde tek kitap.",tasinacak:""},
    {id:"classroom",ad:"Classroom",kalip:"odev",durum:"aktif",renk:"kehribar",hedef:"",url:"https://classroom.google.com/",acik:false,olusma:t,not:"Google Classroom'daki ödevlerin takibi: ders, son tarih, durum.",tasinacak:""}
  ],
  gorevler:[]}}
let S=null;
function load(){try{S=JSON.parse(ls.get(VK)||"null")}catch(e){S=null}if(!S||!Array.isArray(S.isler))S=seed();S.hedefler=S.hedefler||[];S.gorevler=S.gorevler||[];S.kitaplar=S.kitaplar||[];S.kategoriler=S.kategoriler||[];S.gufte=S.gufte||{};S.belgeler=S.belgeler||[];S.mig=S.mig||{};S.gorevler.forEach(g=>{if(!g.durum)g.durum=g.done?"bitti":"yapilacak"});const yetim=S.gorevler.filter(g=>!isBy(g.is));if(yetim.length){const w=genelIs();yetim.forEach(g=>g.is=w.id);yetimKaydet=true}if(okAta())yetimKaydet=true}
// Sürüm 14: işi olmayan kitap, belge ve kategorileri bir okuma işine bağla (yoksa "Okuma" işi açılır).
// İlk taşımadan önce bu cihazda bir yedek alınır (mecmua-yedek-okuma). Hiçbir kayıt silinmez; yalnız "is" alanı eklenir.
function okAta(){const L=[...(S.kitaplar||[]),...(S.belgeler||[]),...(S.kategoriler||[])].filter(x=>!x.is||!isBy(x.is));if(!L.length)return false;
  try{if(!ls.get("mecmua-yedek-okuma"))ls.set("mecmua-yedek-okuma",JSON.stringify({tarih:nowISO(),kitaplar:S.kitaplar||[],belgeler:S.belgeler||[],kategoriler:S.kategoriler||[]}))}catch(e){}
  let w=S.isler.find(x=>x.kalip==="okuma"&&x.durum!=="bitti")||S.isler.find(x=>x.kalip==="okuma");
  if(!w){w={id:isBy("okuma")?uid():"okuma",ad:"Okuma",kalip:"okuma",durum:"aktif",renk:"lacivert",hedef:"",url:"",not:"Kitaplar ve PDF belgeler.",acik:false,olusma:today()};S.isler.push(w)}
  L.forEach(x=>x.is=w.id);return true}
let yetimKaydet=false;
let pushT=null;
function save(){ls.set(VK,JSON.stringify(S));ls.set(TK,String(Date.now()));clearTimeout(pushT);pushT=setTimeout(push,1200);if(typeof gsDegisti==="function")gsDegisti()}
const isBy=id=>S.isler.find(w=>w.id===id);
const gBy=id=>S.gorevler.find(g=>g.id===id);
const altDone=g=>(g.alt||[]).filter(a=>a.done).length;
const fmtMin=m=>m?`${Math.floor(m/60)?Math.floor(m/60)+" sa ":""}${m%60?m%60+" dk":""}`.trim():"–";
const GD={yapilacak:"Yapılacak",devam:"Devam ediyor",bitti:"Tamamlandı"};
const nowISO=()=>{const d=new Date();return `${iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`};
const bitGun=g=>(g.bitis||g.tarih||"").slice(0,10);
const bitSaat=g=>(g.bitis||"").length>10?g.bitis.slice(11,16):"";
function setDurum(g,v){g.durum=v;g.son=nowISO();g.done=v==="bitti";if(g.done){g.bitis=nowISO();(g.alt||[]).forEach(a=>a.done=true)}else{g.bitis="";if(v==="yapilacak"&&(g.alt||[]).every(a=>a.done))(g.alt||[]).forEach(a=>a.done=false)}}
const stSel=(g)=>`<select class="st st-${g.durum||"yapilacak"}" data-st="${g.id}" aria-label="Durum: ${esc(g.ad)}">${Object.entries(GD).map(([k,v])=>`<option value="${k}" ${(g.durum||"yapilacak")===k?"selected":""}>${v}</option>`).join("")}</select>`;

// --- Arapça: Silsiletü'l-Lisan Takvim'i (salt okunur)
function arapca(){try{const p=JSON.parse(ls.get(AK)||"null");return p&&Array.isArray(p.days)?p:null}catch(e){return null}}
function arapcaGun(d){const p=arapca();if(!p)return[];const D=p.days.find(x=>x.date===d);if(!D)return[];
  const BN=["","Temhîdî 1","Temhîdî 2","Mübtedi 1","Mübtedi 2"];
  const ST={kamus:["Kâmus",b=>n=>`#d${b}-${n}`],muzakere:["Müzâkere",b=>n=>`#k${b}-${n}-${n}`],hivar:["Hivâr",b=>n=>`#t${b}-${n}-1-oku`],muhadese:["Muhâdese",b=>n=>`#m${b}-${n}`],imtihan:["İmtihan",b=>n=>`#s${b}-${n}`]};
  return D.items.map(i=>{let t,h="#planim";
    if(i.kind==="ders"){t=`${BN[i.b]||""} · ${i.no}. ders`;const s=i.steps?Object.keys(i.steps):[];if(s.length)t+=` (${s.filter(k=>i.steps[k]).length}/${s.length} adım)`}
    else if(i.kind==="calisma"){const s=ST[i.act];t=`${s?s[0]:"Çalışma"} · ${BN[i.b]||""} ${i.no}. ders`;if(s)h=s[1](i.b)(i.no)}
    else{t=i.text||"Görev";if(i.href&&i.href.startsWith("#"))h=i.href}
    return{id:i.id,t,done:!!i.done,min:i.min||0,h:SILSILE+h}})}
// Arapça planına yazma: önce bu cihazdaki kopya, sonra Silsile'nin bulut belgesi (users/{uid}) güncellenir.
// Değişiklik buluttaki en güncel kopyaya yeniden uygulanır; Silsile açıldığında oradan okur.
async function arYaz(fn,ok){const p=arapca();if(!p)return;if(fn(p)===false)return;ls.set(AK,JSON.stringify(p));render();
  if(!user||!db)return;try{const ref=db.collection("users").doc(user.uid);const r=await ref.get();if(!r.exists){toast("Silsile'de kayıt bulunamadı; değişiklik yalnız burada kaldı");return}
    const doc=r.data()||{};const data=Object.assign({},doc.data||{});let c=null;try{c=JSON.parse(data["arapca-planim"]||"null")}catch(e){}
    if(c&&Array.isArray(c.days)){if(fn(c)===false)return}else c=p;
    data["arapca-planim"]=JSON.stringify(c);await ref.set(Object.assign({},doc,{data,updated:Date.now()}));ls.set(AK,data["arapca-planim"]);if(ok)toast(ok)}
  catch(e){toast("Silsiletü'l-Lisan'a kaydedilemedi; bağlantıyı kontrol et")}}
function arItem(p,id){for(const D of p.days){const i=D.items.findIndex(x=>x.id===id);if(i>-1)return{D,i,it:D.items[i]}}return null}
function arGunu(p,date){let D=p.days.find(x=>x.date===date);if(!D){D={id:uid(),date,title:"",items:[]};p.days.push(D)}return D}
function arDone(id,v){arYaz(p=>{const f=arItem(p,id);if(!f)return false;f.it.done=v;if(f.it.steps)Object.keys(f.it.steps).forEach(k=>f.it.steps[k]=v)},v?"Arapça görev tamamlandı":"")}
function arTasi(id,date){arYaz(p=>{const f=arItem(p,id);if(!f)return false;if(f.D.date===date)return false;f.D.items.splice(f.i,1);arGunu(p,date).items.push(f.it)},`Arapça görev ${rel(date)} gününe taşındı`)}
function arEkle(date,text,min){const id="mc"+uid();arYaz(p=>{const D=arGunu(p,date);if(D.items.some(x=>x.id===id))return false;D.items.push({id,kind:"konu",text,min,done:false})},`Arapça planına eklendi · ${rel(date)}`)}

// --- Firebase
let auth=null,db=null,user=null,known=false;
const isOwner=u=>!!(u&&u.email&&OWNERS.includes(u.email.toLowerCase()));
let member=false;const ok=()=>!!(user&&member);
async function checkMember(u){if(!u)return false;if(isOwner(u))return true;
  try{const d=await db.collection("mecmua_izin").doc(String(u.email||"").toLowerCase()).get();return !!d.exists}catch(e){return false}}
async function push(){clearTimeout(pushT);pushT=null;if(!user||!db||!member)return;const t=+(ls.get(TK)||Date.now());
  try{await db.collection("mecmua").doc(user.uid).set({veri:JSON.stringify(S),updated:t});setSync("Kaydedildi")}catch(e){setSync("Kaydedilemedi; bağlantı gelince tekrar denenecek")}}
addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&pushT)push()});
addEventListener("pagehide",()=>{if(pushT)push()});
async function pull(u){
  try{const r=await db.collection("users").doc(u.uid).get();if(r.exists){const d=r.data()&&r.data().data;if(d&&d["arapca-planim"])ls.set(AK,d["arapca-planim"])}}catch(e){}
  let doc=null;try{doc=await db.collection("mecmua").doc(u.uid).get()}catch(e){setSync("Buluta ulaşılamadı; bu cihazdaki kayıt kullanılıyor");return}
  const same=ls.get(UK)===u.uid,localT=+(ls.get(TK)||0);
  if(doc.exists){const r=doc.data();if(!same||(r.updated||0)>localT){try{S=JSON.parse(r.veri)}catch(e){}ls.set(VK,JSON.stringify(S));ls.set(TK,String(r.updated||Date.now()))}else if(localT>(r.updated||0))push()}
  else{if(!same){S=seed();ls.set(VK,JSON.stringify(S))}ls.set(TK,String(Date.now()));await push()}
  ls.set(UK,u.uid);load()}
let syncMsg="";function setSync(t){syncMsg=t;const e=$("acc-sync");if(e)e.textContent=t}

// --- Yönlendirme
const PAGES={bugun:["Bugün","اَلْيَوْمُ","Bütün işlerin bugünkü görevleri."],plan:["Plan","اَلْخُطَّةُ","Hedefler ve onlara bağlı işler. Yeni bir iş buradan açılır."],takvim:["Takvim","اَلتَّقْوِيمُ","Görevlerin hafta, ay ya da yıl görünümünde, işlerin renkleriyle."],hafta:["Bakış","نَظْرَةٌ","Hafta, ay ya da yıl ölçeğinde hangi işte ne kadar ilerledin, ne aksadı."],okuma:["Okumalarım","","Okuma planındaki kitaplar ve yüklediğin PDF'ler."],kisiler:["Kişiler","","Mecmûa'yı kullanabilecek kişiler. Her kişinin kendi boş alanı olur; kimse başkasının alanını göremez."],arsiv:["Arşiv","اَلْخِزَانَةُ","Biten işler ve tamamlanan görevler; yıllara göre, aranabilir."]};
let route="bugun",arg=null,okFocus=null;
function parse(){const h=location.hash.slice(1);let m;
  if((m=h.match(/^is-([\w-]+)$/))){route="is";arg=m[1];return}
  if((m=h.match(/^gorev-([\w-]+)$/))){route="bugun";arg=m[1];return}
  if((m=h.match(/^oku-([\w-]+)(?:~([\w-]+))?$/))){route="oku";arg=m[1];okFocus=m[2]||null;return}
  if(h==="bakis"){route="hafta";arg=null;return}
  route=PAGES[h]||h==="giris"?h:"bugun";arg=null}
function go(h){if(location.hash==="#"+h)render();else location.hash=h}
addEventListener("hashchange",()=>{parse();render();scrollTo(0,0)});

// --- Çizim
const ICON={
  bugun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
  takvim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  hafta:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
  okuma:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>',
  arsiv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/></svg>',
  arti:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'};
const NAV=["bugun","plan","takvim","hafta","arsiv"];
function drawNav(){
  const ok=user&&member;
  const cur=route==="is"?"plan":route;
  $("tabs").innerHTML=ok?NAV.map(k=>`<a class="tab" href="#${k}" title="${esc(PAGES[k][0])}"${cur===k?' aria-current="page"':""}>${ICON[k]}<span class="tl">${esc(PAGES[k][0])}</span></a>`).join(""):"";
  $("bar").innerHTML=ok?NAV.filter(k=>k!=="arsiv").map(k=>`<a href="#${k}"${cur===k?' aria-current="page"':""}>${ICON[k]}${esc(k==="hafta"?"Bakış":PAGES[k][0])}</a>`).join(""):"";
  $("bar").hidden=!ok;$("add-b").hidden=!ok;$("ara-b").hidden=!ok;
  const a=$("acc");
  if(!user){a.innerHTML="";return}
  const name=user.displayName||user.email||"";const ini=String(name).trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toLocaleUpperCase("tr");
  a.innerHTML=`<button type="button" class="acc-me" id="acc-me" aria-haspopup="true" aria-expanded="false"><span class="acc-av">${esc(ini)}</span><span class="acc-nm">${esc(String(name).split(" ")[0])}</span></button>
  <div class="acc-menu" id="acc-menu" hidden><b>${esc(user.displayName||"")}</b><span>${esc(user.email||"")}</span><nav class="acc-nav" aria-label="Diğer bölümler">${member?`<a href="#hafta">${ICON.hafta}Bakış</a><a href="#arsiv">${ICON.arsiv}Arşiv</a>`:""}</nav><small id="acc-sync">${esc(syncMsg||"Kayıtlar hesabına eşitleniyor.")}</small>${member?`<div class="acc-ek"><button type="button" class="btn" data-act="aktar">İçe aktar</button><div id="gs-durum">${gsDurum()}</div></div>`:""}${member&&isOwner(user)?`<a class="btn" href="#kisiler">Kişiler</a>`:""}${member&&hasPass()?`<button type="button" class="btn" data-act="sifre">Şifremi değiştir</button><form id="f-sifre" hidden style="display:flex;flex-direction:column;gap:6px"><label class="f">Yeni şifre<input type="password" name="p" minlength="6" autocomplete="new-password" required></label><button class="btn main">Kaydet</button></form>`:""}<button type="button" class="btn" data-act="cikis">Çıkış yap</button><div class="tema" role="group" aria-label="Tema"><span>Tema</span>${[["","Otomatik"],["light","Açık"],["dark","Koyu"]].map(([k,t])=>`<button type="button" data-tema="${k}" aria-pressed="${temaAl()===k}">${t}</button>`).join("")}</div><div class="acc-alt"><a href="/gizlilik/" target="_blank" rel="noopener">Gizlilik</a>${member?`<button type="button" data-act="hsil">Hesabımı sil</button>`:""}</div></div>`}
// Tema tercihi bu cihazda tutulur; boşsa cihazın ayarı izlenir
function temaAl(){try{const t=localStorage.getItem("mecmua-tema");return t==="light"||t==="dark"?t:""}catch(e){return ""}}
function temaKur(t){try{if(t)localStorage.setItem("mecmua-tema",t);else localStorage.removeItem("mecmua-tema")}catch(e){}const r=document.documentElement;if(t)r.setAttribute("data-theme",t);else r.removeAttribute("data-theme");
  const M=[...document.querySelectorAll('meta[name="theme-color"]')];if(M.length>=2){if(t){M.forEach(m=>{m.setAttribute("content",t==="dark"?"#141210":"#f7f4ee");m.removeAttribute("media")})}else{M[0].setAttribute("content","#f7f4ee");M[0].setAttribute("media","(prefers-color-scheme: light)");M[1].setAttribute("content","#141210");M[1].setAttribute("media","(prefers-color-scheme: dark)")}}
  document.querySelectorAll("[data-tema]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tema===t))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-tema]");if(!b)return;temaKur(b.dataset.tema);if(route==="oku")render()});
const hasPass=()=>!!(user&&(user.providerData||[]).some(p=>p&&p.providerId==="password"));
function band(k,extra,wide){const p=PAGES[k];return `<section class="band"><div class="band-in${wide?" wide":""}"><div><h1>${esc(p[0])}</h1><p>${extra||esc(p[2])}</p></div></div></section>`}

// Görev satırı (açılır, alt çalışmalı)
const OPN=new Set();let hl=null;
// --- Güfteler (Meşk eserleri): S.gufte = {eser adı: metin}
const nrm=t=>String(t||"").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f'’]/g,"").replace(/[^a-z0-9çğışöü ]/g," ").replace(/\s+/g," ").trim();
const eserParca=ad=>ad.replace(/\s*\([^)]*\)\s*/g," ").split(" + ").map(p=>p.replace(/[…]+/g,"").trim()).filter(Boolean);
function eserler(){const B=[];(S.gorevler||[]).forEach(g=>{if(g.is!=="mesk"||/haftal|aşama|tekrar/i.test(g.ad))return;eserParca(g.ad).forEach(b=>{if(!B.includes(b))B.push(b)})});
  return B.filter(b=>!B.some(o=>o!==b&&o.length>b.length&&nrm(o).startsWith(nrm(b))))}
function eserOf(g){if(g.is!=="mesk")return [];const E=eserler();return eserParca(g.ad).map(b=>{const k=nrm(b);return E.find(e=>nrm(e).startsWith(k))||E.find(e=>k.startsWith(nrm(e)))||null}).filter(Boolean).filter((e,i,a)=>a.indexOf(e)===i)}
function gufBtn(e,cls){const v=(S.gufte||{})[e];return `<button type="button" class="${cls||"guf-b"}" data-act="gufte" data-e="${esc(e)}"${v?"":` data-bos="1"`}>Güfte${cls?"":""}</button>`}
function openGufte(e,edit){let d=$("gdrw");if(!d){d=document.createElement("div");d.id="gdrw";d.className="drw";d.hidden=true;document.body.appendChild(d)}
  const v=(S.gufte||{})[e]||"";const ed=edit||!v;
  d.innerHTML=`<div class="drw-bg" data-act="gufkapat"></div><aside class="drw-p guf-p" role="dialog" aria-modal="true" aria-labelledby="guf-t"><div class="drw-h"><h2 id="guf-t">${esc(e)}</h2><button type="button" class="btn quiet" data-act="gufkapat" aria-label="Kapat">✕</button></div>
   ${ed?`<form id="f-gufte" class="drw-f" data-e="${esc(e)}"><label class="f">Güfte<textarea name="t" rows="14" placeholder="Güfteyi buraya yaz ya da yapıştır. Her mısra ayrı satırda.">${esc(v)}</textarea></label><div class="row end">${v?`<button type="button" class="btn quiet" data-act="gufvaz" data-e="${esc(e)}">Vazgeç</button>`:""}<button class="btn main">Kaydet</button></div></form>`
     :`<div class="guf">${esc(v)}</div><div class="row end" style="margin-top:16px"><button type="button" class="btn" data-act="gufduz" data-e="${esc(e)}">Düzenle</button></div>`}</aside>`;
  d.hidden=false;requestAnimationFrame(()=>d.classList.add("on"));const t=d.querySelector("textarea");if(t)t.focus();else d.querySelector("[data-act=gufkapat].btn").focus()}
function closeGufte(){const d=$("gdrw");if(d){d.classList.remove("on");setTimeout(()=>{d.hidden=true},200)}}
function gRow(g,o){o=o||{};const w=isBy(g.is)||{};const A=g.alt||[];const c=altDone(g);const op=OPN.has(g.id)&&A.length;
  const rows=A.map((a,i)=>`<li class="s${a.done?" done":""}"><label class="ck sm" style="--c:${col(w)}"><input type="checkbox" data-alt="${g.id}|${i}" ${a.done?"checked":""} aria-label="${esc(a.t)} yapıldı"><span></span></label>${a.h?`<a class="sa" ${lnk(a.h)}><b>${esc(a.t)}</b><i aria-hidden="true">${ext(a.h)?"↗":"›"}</i></a>`:`<div class="sa"><b>${esc(a.t)}</b></div>`}</li>`).join("");
  const meta=[o.tarih?esc(rel(g.tarih)):"",g.done&&g.bitis?esc(fmtS(bitGun(g)))+(bitSaat(g)?" "+bitSaat(g):""):""].filter(Boolean).join(" · ");
  const EG=eserOf(g);const links=EG.map(e=>`<button type="button" class="guf-l" data-act="gufte" data-e="${esc(e)}">Güfte${EG.length>1?" · "+esc(e.split(" ").slice(0,2).join(" ")):""}${(S.gufte||{})[e]?"":" <i>(boş)</i>"}</button>`).join("")+(g.h?`<a ${lnk(g.h)}>Aç ${ext(g.h)?"↗":"→"}</a>`:"")+(g.lk||[]).map(x=>`<a ${lnk(x.h)}>${esc(x.t)} ${ext(x.h)?"↗":"→"}</a>`).join("");
  return `<li class="it${g.done?" done":""}${hl===g.id?" hl":""}${op?" open":""}" id="g-${g.id}">
   <label class="ck" style="--c:${col(w)}"><input type="checkbox" data-done="${g.id}" ${g.done?"checked":""} aria-label="${esc(g.ad)} tamamlandı"><span></span></label>
   <div class="it-b"><div class="it-r"><button type="button" class="it-op" data-op="${g.id}" aria-expanded="${!!op}" ${A.length?"":"disabled"}><span class="it-h">${o.is?`<span class="chip" style="color:${col(w)}"><span class="dot" style="--c:${col(w)}"></span>${esc(w.ad||"")}</span>`:""}<b>${esc(g.ad)}</b>${meta?`<small>${meta}</small>`:""}${g.min?`<small class="it-mm">${g.min} dk</small>`:""}</span></button>
    <span class="it-x">${o.tasi?`<button type="button" class="it-bg" data-act="bugune" data-id="${g.id}">Bugüne al</button>`:""}${odDugme(g)}${stSel(g)}<small class="it-min"${calisilan(g)?' title="Çalışılan / planlanan"':""}>${calisilan(g)?calisilan(g)+(g.min?"/"+g.min:"")+" dk":g.min?g.min+" dk":""}</small><span class="it-c">${A.length?`<button type="button" class="cnt${c===A.length?" ok":""}" data-op="${g.id}" aria-expanded="${!!op}" aria-label="Alt çalışmalar ${c}/${A.length}">${c}/${A.length}<i aria-hidden="true">▾</i></button>`:""}</span>${o.sil?`<button type="button" class="it-del" data-act="gsil" data-id="${g.id}" aria-label="Görevi sil: ${esc(g.ad)}" title="Sil"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/></svg><span>Emin misin?</span></button>`:""}</span></div>
   ${g.not?`<p>${esc(g.not)}</p>`:""}${links?`<div class="it-ln">${links}</div>`:""}
   ${op?`<div class="sub"><ul class="sub-l">${rows}</ul></div>`:""}</div></li>`}
function extRows(L){const c=col(isBy("arapca")||{renk:"zumrut"});return L.map(x=>`<div class="ext${x.done?" done":""}"><label class="ck sm" style="--c:${c}"><input type="checkbox" data-ardone="${esc(x.id)}" ${x.done?"checked":""} aria-label="${esc(x.t)} tamamlandı"><span></span></label><a href="${esc(x.h)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b>${x.min?`<small>${x.min} dk</small>`:""}</a><span aria-hidden="true">↗</span></div>`).join("")}

// İlk giriş rehberi: hiç işi olmayana "önce bir iş aç", işi olup hiç görevi olmayana "ilk görevini ekle"
function ilkRehber(){const isY=!S.isler.length,gorY=!S.gorevler.length;if(!isY&&!gorY)return "";
  const adim=(n,t,on,ok)=>`<li class="${on?"on":""}${ok?" ok":""}"><span>${ok?"✓":n}</span>${t}</li>`;
  const ust=`<ol class="ilk-ad" aria-label="İlk adımlar">${adim(1,"İş aç",isY,!isY)}${adim(2,"Görev ekle",!isY&&gorY,false)}</ol>`;
  if(isY)return `<section class="card ilk" aria-labelledby="ilk-h">${ust}<h2 id="ilk-h">Önce bir iş aç</h2>
   <p class="ilk-p">Mecmûa'da plan işler üzerine kurulur: bir ders, bir okuma listesi, bir ödev ya da bir proje. İlk işini aç, görevlerini sonra ona eklersin.</p>
   <form id="f-ilk" class="ilk-f"><label class="f">İşin adı<input name="ad" required maxlength="60" autocomplete="off" placeholder="Ör. Kitap okuma, Araştırma, Proje"></label>
    <fieldset class="ilk-k"><legend>Ne tür bir iş?</legend>${["program","okuma","odev","liste","serbest"].map(k=>`<label><input type="radio" name="kalip" value="${k}" ${k==="serbest"?"checked":""}><span><b>${esc(KALIP[k].ad)}</b><small>${esc(KALIP[k].d)}</small></span></label>`).join("")}</fieldset>
    <div class="row end"><button class="btn main">İlk işimi aç</button></div></form></section>`;
  const w=S.isler.filter(x=>x.durum!=="bitti")[0]||S.isler[0];
  return `<section class="card ilk" aria-labelledby="ilk-h">${ust}<h2 id="ilk-h">İlk görevini ekle</h2>
   <p class="ilk-p"><b>${esc(w.ad)}</b> hazır. Şimdi bugün ya da bu hafta yapacağın ilk şeyi ekle; Bugün ve Takvim sayfaları görevlerle dolacak.</p>
   <div class="row"><button type="button" class="btn main" data-act="ilkgorev" data-id="${esc(w.id)}">İlk görevimi ekle</button><a class="btn quiet" href="#is-${esc(w.id)}">İşin sayfasını aç</a></div></section>`}
// Günün sözü: güne göre sırayla değişir. Ayet metinleri meâldir; Mesnevî beyti Türkçe tercümedir.
const SOZLER=[
 ["Oku! Yaratan Rabbinin adıyla.","Alak, 1 (meâl)"],
 ["De ki: Hiç bilenlerle bilmeyenler bir olur mu?","Zümer, 9 (meâl)"],
 ["Rabbim, ilmimi artır.","Tâhâ, 114 (meâl)"],
 ["İlim ilim bilmektir, ilim kendin bilmektir; / Sen kendini bilmezsin, bu nice okumaktır?","Yunus Emre"],
 ["Söz ola kese savaşı, söz ola kestire başı.","Yunus Emre"],
 ["Dinle, bu ney nasıl şikâyet ediyor; ayrılıklardan nasıl bahsediyor.","Mevlânâ, Mesnevî (1. beyit, tercüme)"],
 ["Hoşça bak zâtına kim zübde-i âlemsin sen / Merdüm-i dîde-i ekvân olan âdemsin sen","Şeyh Gâlib"],
 ["Âyinesi iştir kişinin, lâfa bakılmaz / Şahsın görünür rütbe-i aklı eserinde","Ziya Paşa"]];
function gununSozu(){const d=P(today());const n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);const [m,k]=SOZLER[n%SOZLER.length];
  return `<figure class="hero-e"><blockquote>${m.split(" / ").map(esc).join("<br>")}</blockquote><figcaption>${esc(k)}</figcaption></figure>`}
let lateAcik=false;
document.addEventListener("toggle",e=>{if(e.target.classList&&e.target.classList.contains("late"))lateAcik=e.target.open},true);
function vBugun(){const t=today();const u=user;
  const L=S.gorevler.filter(g=>g.tarih===t);const late=S.gorevler.filter(g=>!g.done&&g.tarih<t);
  const ar=arapcaGun(t);const arW=isBy("arapca");
  const all=L.length+ar.length,dn=L.filter(g=>g.done).length+ar.filter(x=>x.done).length;
  const open=L.filter(g=>!g.done),doneT=S.gorevler.filter(g=>g.done&&bitGun(g)===t);
  const by={};open.forEach(g=>(by[g.is]=by[g.is]||[]).push(g));
  const order=S.isler.filter(w=>by[w.id]).map(w=>w.id);Object.keys(by).forEach(k=>{if(!order.includes(k))order.push(k)});
  const groups=order.map(k=>{const w=isBy(k)||{ad:"Diğer"};const G=by[k];return `<div class="grp"><div class="grp-h"><span class="dot" style="--c:${col(w)}"></span><a href="#is-${esc(k)}">${esc(w.ad)}</a><small>${G.length} açık</small></div><ul class="list">${G.map(g=>gRow(g)).join("")}</ul></div>`}).join("");
  const arBlock=ar.length&&arW&&arW.durum!=="bitti"?`<div class="grp"><div class="grp-h"><span class="dot" style="--c:${col(arW)}"></span><a href="#is-arapca">Arapça</a><small>Silsiletü'l-Lisan Takvim'inden · ${ar.filter(x=>x.done).length}/${ar.length}</small></div>${extRows(ar)}</div>`:"";
  return band("bugun",esc(fmt(t)))+`<div class="wrap">
  <div class="card hero"><div class="hero-l"><div class="hero-g">Hoş geldin, ${esc(String(u&&u.displayName||"Berkay").split(" ")[0])}</div>${gununSozu()}</div>
   <span class="pill">${dn}/${all} görev · ${S.isler.filter(w=>w.durum==="aktif").length} aktif iş${late.length?` · ${late.length} bekleyen`:""}</span></div>
  ${ilkRehber()}${devamSerit()}
  ${typeof okBugun==="function"?okBugun():""}
  ${!S.gorevler.length&&!arBlock?"":`<div class="card">${groups||arBlock?groups+arBlock:`<div class="empty">${L.length?"Bugünün görevleri bitti.":"Bugün için görev yok. Sağ üstteki <b>Ekle</b> ile ya da bir işin sayfasından görev ekleyebilirsin."}</div>`}</div>`}
  ${doneT.length?`<details class="card"><summary class="sec-h" style="cursor:pointer;margin:0">Bugün tamamlananlar <small>${doneT.length} · Arşiv'e geçti</small></summary><ul class="list" style="margin-top:8px">${doneT.map(g=>gRow(g,{is:1})).join("")}</ul></details>`:""}
  ${late.length?`<details class="card late"${lateAcik?" open":""}><summary><span class="late-s">Önceki günlerden <b>${late.length} görev</b> bekliyor</span><span class="late-i" aria-hidden="true">İncele</span></summary><ul class="list">${late.sort((a,b)=>a.tarih<b.tarih?-1:1).map(g=>gRow(g,{is:1,tarih:1,tasi:1})).join("")}</ul></details>`:""}
  </div>`}

let planF="aktif";
function isCard(w){const G=S.gorevler.filter(g=>g.is===w.id);const d=G.filter(g=>g.done).length;const nxt=G.filter(g=>!g.done&&g.tarih>=today()).sort((a,b)=>a.tarih<b.tarih?-1:1)[0];const h=w.hedef&&S.hedefler.find(x=>x.id===w.hedef);
  return `<a class="work" href="#is-${esc(w.id)}" data-hg="${esc(w.hedef||"")}" style="--c:${col(w)}"><b><span class="dot" style="--c:${col(w)}"></span>${esc(w.ad)}</b><div class="meta"><span class="chip">${esc(KALIP[w.kalip]?KALIP[w.kalip].ad:"")}</span><span class="chip${w.durum==="aktif"?" on":""}">${esc(DURUM[w.durum])}</span>${h?`<span class="chip">${esc(h.ad)}</span>`:""}</div>
   ${G.length?`<div class="prog" style="--c:${col(w)}"><i style="width:${d/G.length*100}%"></i></div><p>${d}/${G.length} görev${nxt?` · sıradaki: ${esc(nxt.ad)} (${esc(rel(nxt.tarih))})`:""}</p>`:`<p>${w.kalip==="dis"?"Kendi sitesinde takip ediliyor.":esc(w.tasinacak?"İçerik taşınacak.":"Henüz görev atanmadı.")}</p>`}</a>`}
const colorPick=(name,cur)=>`<div class="colors" role="radiogroup" aria-label="Renk">${Object.entries(RENK).map(([k,v])=>`<label><input type="radio" name="${name}" value="${k}" ${k===cur?"checked":""} aria-label="${k}"><span style="--c:${v}"></span></label>`).join("")}</div>`;
function vPlan(){
  const W=S.isler.filter(w=>planF==="hepsi"?w.durum!=="bitti":w.durum===planF);
  const goals=S.hedefler.filter(h=>!h.bitti).map(h=>{const I=S.isler.filter(w=>w.hedef===h.id);const G=S.gorevler.filter(g=>I.some(w=>w.id===g.is));const d=G.filter(g=>g.done).length;
    return `<div class="goal" data-hg="${h.id}"><div class="goal-h"><div><b>${esc(h.ad)}</b>${h.tarih?`<br><small>${esc(fmtS(h.tarih))} · ${esc(rel(h.tarih))}</small>`:""}</div><button type="button" class="btn quiet" data-act="hbitir" data-id="${h.id}">Tamamlandı</button></div>${h.not?`<div class="muted" style="font-size:13.5px">${esc(h.not)}</div>`:""}
     ${G.length?`<div class="prog"><i style="width:${d/G.length*100}%"></i></div>`:""}<small class="muted">${I.length} iş${G.length?` · ${d}/${G.length} görev`:" · Henüz görev atanmadı"}</small>
     ${I.length?`<ul>${I.map(w=>`<li><a href="#is-${esc(w.id)}"><span class="dot" style="--c:${col(w)}"></span>${esc(w.ad)}</a></li>`).join("")}</ul>`:`<small class="muted">Bir işin sayfasından bu hedefe bağlayabilirsin.</small>`}</div>`}).join("");
  return band("plan")+`<div class="wrap">
  <div class="card"><h2>Hedefler <small>${S.hedefler.filter(h=>!h.bitti).length}</small></h2>${goals?`<div class="goals">${goals}</div>`:`<div class="empty">Henüz hedef yok. Dönemlik ya da yıllık bir hedef ekle; işleri ona bağla.</div>`}
   <details style="margin-top:12px"><summary class="btn">Hedef ekle</summary><form id="f-hedef" class="row" style="margin-top:10px"><label class="f">Hedef<input name="ad" required placeholder="Ör. Bu dönem 10 kitap bitirmek"></label><label class="f">Bitiş tarihi<input name="tarih" type="date"></label><label class="f" style="flex-basis:100%">Not<input name="not"></label><div class="row end" style="flex-basis:100%"><button class="btn main">Hedefi ekle</button></div></form></details></div>
  <div class="card"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="margin:0">İşler</h2><div class="seg" role="group" aria-label="Süz">${[["aktif","Aktif"],["beklemede","Beklemede"],["hepsi","Hepsi"]].map(([k,t])=>`<button type="button" data-pf="${k}" aria-pressed="${planF===k}">${t}</button>`).join("")}</div></div>
   ${W.length?`<div class="works">${W.map(isCard).join("")}</div>`:`<div class="empty">Bu süzgeçte iş yok.</div>`}
   <details style="margin-top:12px"><summary class="btn">Yeni iş aç</summary><form id="f-is" style="margin-top:10px;display:flex;flex-direction:column;gap:10px"><div class="row"><label class="f">İşin adı<input name="ad" required placeholder="Ör. Kitap okuma, Araştırma, Proje"></label><label class="f">Kalıp<select name="kalip">${Object.entries(KALIP).map(([k,v])=>`<option value="${k}">${esc(v.ad)} · ${esc(v.d)}</option>`).join("")}</select></label><label class="f">Hedef<select name="hedef"><option value="">Hedefsiz</option>${S.hedefler.filter(h=>!h.bitti).map(h=>`<option value="${h.id}">${esc(h.ad)}</option>`).join("")}</select></label></div>
    <div class="row"><label class="f">Bağlantı (dış site ise)<input name="url" type="url" placeholder="https://"></label><label class="f">Kısa açıklama<input name="not"></label></div><div class="f">Renk${colorPick("renk","turkuaz")}</div><div class="row end"><button class="btn main">İşi aç</button></div></form></details></div>
  </div>`}

function vIs(){const w=isBy(arg);if(!w)return band("plan")+`<div class="wrap"><div class="empty">Bu iş bulunamadı. <a href="#plan">Plan'a dön</a></div></div>`;
  const t=today();const G=S.gorevler.filter(g=>g.is===w.id);const up=G.filter(g=>!g.done).sort((a,b)=>a.tarih<b.tarih?-1:a.tarih>b.tarih?1:0);const past=G.filter(g=>g.done).sort((a,b)=>(a.bitis||a.tarih)<(b.bitis||b.tarih)?1:-1);
  const byDay={};up.forEach(g=>(byDay[g.tarih]=byDay[g.tarih]||[]).push(g));
  const upH=Object.keys(byDay).sort().map(d=>`<div class="grp"><div class="grp-h">${esc(fmt(d))}<small>${esc(rel(d))}</small></div><ul class="list">${byDay[d].map(g=>gRow(g,{sil:1})).join("")}</ul></div>`).join("");
  let dis="";if(w.kalip==="dis"&&w.url){dis=`<a class="is-open" href="${esc(w.url)}" target="_blank" rel="noopener"><span><b>${esc(w.ad)} sitesini aç</b><br><span>${esc(w.url.replace(/^https?:\/\//,"").replace(/\/$/,""))}</span></span><i>Aç ↗</i></a>`;
    if(w.url.startsWith(SILSILE)){const p=arapca();const days=p?p.days.filter(D=>D.date>=t).sort((a,b)=>a.date<b.date?-1:1).slice(0,5):[];
      dis+=`<div class="card"><h2>Silsiletü'l-Lisan Takvim'i <small>sonraki günler</small></h2>${days.length?days.map(D=>`<div class="grp"><div class="grp-h">${esc(fmt(D.date))}<small>${esc(rel(D.date))}</small></div>${extRows(arapcaGun(D.date))}</div>`).join(""):`<div class="empty">Silsiletü'l-Lisan Takvim'inde yaklaşan gün yok ya da henüz eşitlenmedi.</div>`}<p class="muted" style="font-size:13px;margin:10px 0 0">İşaretlemeleri Silsiletü'l-Lisan'da yaparsın; burada her girişte güncellenir.</p></div>`}}
  return `<section class="band"><div class="band-in"><div><div class="is-head"><span class="dot" style="--c:${col(w)}"></span><span class="chip">${esc(KALIP[w.kalip]?KALIP[w.kalip].ad:"")}</span><span class="chip${w.durum==="aktif"?" on":""}">${esc(DURUM[w.durum])}</span><button type="button" class="btn sec" data-act="ayar" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>Ayarlar</button>${kzAday(w).length?`<button type="button" class="btn sec" data-act="kaydir" data-id="${esc(w.id)}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h13M12 3l4 4-4 4M21 17H8M12 13l-4 4 4 4"/></svg>Planı kaydır</button>`:""}</div><h1>${esc(w.ad)}</h1><p>${esc(w.not||"")}</p></div></div></section>
  <div class="wrap">${w.tasinacak?`<div class="note">${esc(w.tasinacak)}</div>`:""}${dis}${w.kalip==="okuma"?okIsBolum(w):""}
  <div class="cols"><div class="card"><h2>Görevler <small>${G.filter(g=>g.done).length}/${G.length}</small></h2>${upH||`<div class="empty">Yaklaşan görev yok.</div>`}
    <details style="margin-top:12px" ${G.length?"":"open"}><summary class="btn">Görev ekle</summary><form id="f-gorev" data-is="${esc(w.id)}" style="margin-top:10px;display:flex;flex-direction:column;gap:10px"><div class="row"><label class="f" style="flex-basis:100%">Görev<input name="ad" required placeholder="Ör. 3. bölüm notlarını özetle"></label><label class="f">Tarih<input name="tarih" type="date" value="${t}" required></label><label class="f">Süre (dk)<input name="min" type="number" min="0" step="5"></label><label class="f">Tekrar<select name="tekrar"><option value="0">Bir kez</option><option value="1">Her gün</option><option value="7">Her hafta</option></select></label><label class="f">Kaç kez<input name="kac" type="number" min="1" max="120" value="1"></label></div>
     <div class="row"><label class="f">Bağlantı<input name="h" placeholder="https:// ya da #is-..."></label><label class="f">Not<input name="not"></label></div>
     <label class="f">Alt çalışmalar (her satıra bir tane; bağlantı için satırın sonuna | ve adres)<textarea name="alt" placeholder="Bölümü oku&#10;Önemli yerleri not al | https://..."></textarea></label><div class="row end"><button class="btn main">Görevi ekle</button></div></form></details>
    ${past.length?`<details style="margin-top:12px"><summary class="btn quiet">Tamamlananlar (${past.length}) · Arşivde</summary><ul class="list">${past.slice(0,60).map(g=>gRow(g)).join("")}</ul></details>`:""}</div>
   <div style="display:flex;flex-direction:column;gap:18px">${isHafta(w)}${w.id==="mesk"&&eserler().length?`<div class="card guf-c"><h2>Güfteler</h2><ul class="guf-ls">${eserler().map(e=>`<li><button type="button" data-act="gufte" data-e="${esc(e)}"><span>${esc(e)}</span><small>${(S.gufte||{})[e]?"Güfte var":"Henüz eklenmedi"}</small></button></li>`).join("")}</ul></div>`:""}
    <div class="card"><h2>Notlar</h2><label class="f"><span class="muted">Bu işe dair serbest notlar; kendiliğinden kaydedilir.</span><textarea id="is-not" data-is="${esc(w.id)}" rows="8">${esc(w.defter||"")}</textarea></label></div></div></div></div>
  <div class="drw" id="drw" hidden><div class="drw-bg" data-act="ayarkapat"></div><aside class="drw-p" role="dialog" aria-modal="true" aria-labelledby="drw-t"><div class="drw-h"><h2 id="drw-t">${esc(w.ad)} · Ayarlar</h2><button type="button" class="btn quiet" data-act="ayarkapat" aria-label="Kapat">✕</button></div><form id="f-isduz" data-is="${esc(w.id)}" class="drw-f"><label class="f">Ad<input name="ad" value="${esc(w.ad)}" required></label><label class="f">Durum<select name="durum">${Object.entries(DURUM).map(([k,v])=>`<option value="${k}" ${w.durum===k?"selected":""}>${v}</option>`).join("")}</select></label><label class="f">Hedef<select name="hedef"><option value="">Hedefsiz</option>${S.hedefler.filter(h=>!h.bitti||h.id===w.hedef).map(h=>`<option value="${h.id}" ${w.hedef===h.id?"selected":""}>${esc(h.ad)}</option>`).join("")}</select></label><label class="f">Kalıp<select name="kalip">${Object.entries(KALIP).map(([k,v])=>`<option value="${k}" ${w.kalip===k?"selected":""}>${esc(v.ad)}</option>`).join("")}</select></label><label class="f">Bağlantı<input name="url" value="${esc(w.url||"")}"></label><label class="f">Açıklama<textarea name="not">${esc(w.not||"")}</textarea></label><div class="f">Renk${colorPick("renk",w.renk)}</div><div class="row end"><button class="btn main">Kaydet</button></div></form>${isSilKutu(w)}</aside></div>`}
function isHafta(w){const t=today(),a=monday(t),z=addD(a,6);const L=S.gorevler.filter(g=>g.is===w.id&&g.tarih>=a&&g.tarih<=z);const d=L.filter(g=>g.done);const m=d.reduce((x,g)=>x+(+g.min||0),0);const nx=S.gorevler.filter(g=>g.is===w.id&&!g.done&&g.tarih>=t).sort((x,y)=>x.tarih<y.tarih?-1:1)[0];
  return `<div class="card wk-s" style="--c:${col(w)}"><h2>Bu hafta</h2><div class="wk-n"><div><b>${d.length}/${L.length}</b><span>görev</span></div><div><b>${esc(fmtMin(m))}</b><span>çalışma</span></div></div><div class="prog" style="--c:${col(w)}"><i style="width:${L.length?d.length/L.length*100:0}%"></i></div>${nx?`<p class="muted" style="margin:8px 0 0;font-size:13px">Sıradaki: <b style="color:var(--ink)">${esc(nx.ad)}</b> · ${esc(rel(nx.tarih))}</p>`:""}</div>`}

let wk=null;
function vTakvim(){if(tkO==="ay")return vTakvimAy();if(tkO==="yil")return vTakvimYil();const t=today();if(!wk)wk=monday(t);const D=[...Array(7)].map((_,i)=>addD(wk,i));
  const days=D.map(d=>{const G=S.gorevler.filter(g=>g.tarih===d);const ar=arapcaGun(d);const arW=isBy("arapca");
    return `<div class="day${d===t?" today":""}${d<t?" past":""}"><div class="day-h"><div><b>${esc(WD[P(d).getDay()])}</b> <span>${P(d).getDate()}</span></div><button type="button" class="day-add" data-act="ekle" data-tarih="${d}" aria-label="${esc(fmt(d))} gününe plan ekle">+ Plan ekle</button></div>
     ${G.map(g=>{const w=isBy(g.is)||{};return `<div class="dt${g.done?" done":""}" style="--c:${col(w)}"><label class="ck sm" style="--c:${col(w)}"><input type="checkbox" data-done="${g.id}" ${g.done?"checked":""} aria-label="${esc(g.ad)} tamamlandı"><span></span></label><a href="#gorev-${g.id}">${esc(g.ad)}<small>${esc(w.ad||"")}${(g.alt||[]).length?` · ${altDone(g)}/${g.alt.length}`:""}</small></a>${mvBtn("g",g.id,d,g.ad)}</div>`}).join("")}
     ${arW&&arW.durum!=="bitti"?ar.map(x=>`<div class="dt${x.done?" done":""}" style="--c:${col(arW)}"><label class="ck sm" style="--c:${col(arW)}"><input type="checkbox" data-ardone="${esc(x.id)}" ${x.done?"checked":""} aria-label="${esc(x.t)} tamamlandı"><span></span></label><a href="${esc(x.h)}" target="_blank" rel="noopener">${esc(x.t)}<small>Arapça · Silsiletü'l-Lisan ↗</small></a>${mvBtn("a",x.id,d,x.t)}</div>`).join(""):""}</div>`}).join("");
  return band("takvim")+`<div class="wrap wide"><div class="wk-nav"><button type="button" class="btn" data-act="wk" data-n="-7" aria-label="Önceki hafta">‹</button><b>${esc(fmtS(D[0]))} – ${esc(fmtS(D[6]))} ${P(D[6]).getFullYear()}</b><button type="button" class="btn" data-act="wk" data-n="7" aria-label="Sonraki hafta">›</button>${wk!==monday(t)?`<button type="button" class="btn quiet" data-act="wk" data-n="0">Bu hafta</button>`:""}${olcekSec("tk",tkO)}</div><div class="week">${days}</div></div>`}

// Takvim: görevin gününü değiştir (kendi görevleri ve Arapça)
function mvBtn(k,id,d,ad){return `<span class="mv"><button type="button" data-act="mv" aria-label="Gününü değiştir: ${esc(ad)}" title="Gününü değiştir">⇄</button><input type="date" class="mv-in" data-mv="${k}|${esc(id)}" value="${d}" aria-label="Yeni gün: ${esc(ad)}" tabindex="-1"></span>`}
let hw=null;
function hDots(w){const t=today();const GN=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];return [...Array(7)].map((_,i)=>{const d=addD(hw,i);let L=S.gorevler.filter(g=>g.is===w.id&&g.tarih===d);let n=L.length,dn=L.filter(g=>g.done).length;
  if(w.id==="arapca"){const A=arapcaGun(d);n+=A.length;dn+=A.filter(x=>x.done).length}
  const st=!n?"bos":dn===n?"tam":dn?"yarim":d<t?"kacti":"plan";const tt=`${GN[i]} ${fmtS(d)}: ${n?`${dn}/${n} görev`:"görev yok"}`;
  return `<i class="hd ${st}" style="--c:${col(w)}" title="${esc(tt)}"></i>`}).join("")}
function vHafta(){if(bkO==="ay")return vBakisAy();if(bkO==="yil")return vBakisYil();const t=today();if(!hw)hw=monday(t);const end=addD(hw,6);
  const G=S.gorevler.filter(g=>g.tarih>=hw&&g.tarih<=end);
  const rows=S.isler.filter(w=>w.durum!=="bitti"||G.some(g=>g.is===w.id)).map(w=>{const L=G.filter(g=>g.is===w.id);const d=L.filter(g=>g.done).length;const m=L.filter(g=>g.done).reduce((a,g)=>a+(+g.min||0),0);
    if(w.id==="arapca"){const A=[...Array(7)].flatMap((_,i)=>arapcaGun(addD(hw,i)));return{w,n:L.length+A.length,d:d+A.filter(x=>x.done).length,m}}
    return{w,n:L.length,d,m}});
  const tot=rows.reduce((a,r)=>a+r.n,0),dn=rows.reduce((a,r)=>a+r.d,0);
  const miss=G.filter(g=>!g.done&&g.tarih<t);const totM=rows.reduce((a,r)=>a+r.m,0);const top=rows.filter(r=>r.d).sort((a,b)=>b.d-a.d||b.m-a.m)[0];
  return band("hafta",`${esc(fmtS(hw))} – ${esc(fmtS(end))} · ${tot?`${dn}/${tot} görev tamamlandı`:"Bu hafta görev planlanmamış"}`)+`<div class="wrap">
  <div class="wk-nav"><button type="button" class="btn" data-act="hw" data-n="-7" aria-label="Önceki hafta">‹</button><b>${esc(fmtS(hw))} – ${esc(fmtS(end))}</b><button type="button" class="btn" data-act="hw" data-n="7" aria-label="Sonraki hafta">›</button>${hw!==monday(t)?`<button type="button" class="btn quiet" data-act="hw" data-n="0">Bu hafta</button>`:""}${olcekSec("bk",bkO)}</div>
  <div class="minis"><div class="mini"><span>Haftalık toplam süre</span><b>${esc(fmtMin(totM))}</b></div><div class="mini"><span>Tamamlanan görev</span><b>${dn}<small>/${tot}</small></b></div><div class="mini"><span>En aktif iş</span><b>${top?`<span class="dot" style="--c:${col(top.w)}"></span> ${esc(top.w.ad)}`:"–"}</b></div></div>
  <div class="card"><h2>İş iş ilerleme</h2><table class="wtab"><thead><tr><th>İş</th><th>İlerleme</th><th class="dh">Günler<span>Pzt–Paz</span></th><th>Görev</th><th>Süre</th></tr></thead><tbody>${rows.map(r=>`<tr><td><a href="#is-${esc(r.w.id)}" style="color:inherit;text-decoration:none;font-weight:700"><span class="dot" style="--c:${col(r.w)}"></span> ${esc(r.w.ad)}</a></td><td><div class="prog" style="--c:${col(r.w)}"><i style="width:${r.n?r.d/r.n*100:0}%"></i></div></td><td class="days" aria-label="Gün gün: ${esc(r.w.ad)}">${hDots(r.w)}</td><td class="n">${r.d}/${r.n}</td><td class="n">${esc(fmtMin(r.m))}</td></tr>`).join("")}</tbody></table></div>
  ${miss.length?`<details class="card late"><summary><span class="late-s">Bu hafta geride kalan <b>${miss.length} görev</b> var</span><span class="late-i" aria-hidden="true">İncele</span></summary><ul class="list">${miss.map(g=>gRow(g,{is:1,tarih:1,tasi:1})).join("")}</ul></details>`:`<div class="card"><h2>Aksayanlar</h2><div class="empty">Bu hafta geride kalan görev yok.</div></div>`}</div>`}

let aq="",ay="";
function vArsiv(){const q=aq.trim().toLocaleLowerCase("tr");const m=s=>!q||String(s||"").toLocaleLowerCase("tr").includes(q);
  const G=S.gorevler.filter(g=>g.done&&(!ay||bitGun(g).startsWith(ay))&&(m(g.ad)||m(g.not)||m((isBy(g.is)||{}).ad)||(g.alt||[]).some(a=>m(a.t))||(g.gunluk||[]).some(n=>m(n.metin)))).sort((a,b)=>(a.bitis||a.tarih)<(b.bitis||b.tarih)?1:-1);
  const W=S.isler.filter(w=>w.durum==="bitti"&&(m(w.ad)||m(w.not)||m(w.defter)));
  const N=S.isler.filter(w=>w.defter&&q&&m(w.defter)&&w.durum!=="bitti");
  const years=[...new Set(S.gorevler.filter(g=>g.done).map(g=>bitGun(g).slice(0,4)).concat((S.kitaplar||[]).filter(k=>k.bitis).map(k=>k.bitis.slice(0,4))))].sort().reverse();
  const byD={};G.forEach(g=>{const k=bitGun(g);(byD[k]=byD[k]||[]).push(g)});
  const KB=(S.kitaplar||[]).filter(k=>k.durum==="bitti"&&(!ay||(k.bitis||"").startsWith(ay))&&(m(k.ad)||m(k.yazar))).sort((a,b)=>(a.bitis||"")<(b.bitis||"")?1:-1);
  const BB=(S.belgeler||[]).filter(b=>b.durum==="bitti"&&(!ay||(b.bitis||"").startsWith(ay))&&(m(b.ad)||m(b.yazar)||(b.isaretler||[]).some(x=>m(x.not)||m(x.metin)))).sort((a,b)=>(a.bitis||"")<(b.bitis||"")?1:-1);
  const HL=q?(S.belgeler||[]).flatMap(b=>(b.isaretler||[]).filter(x=>m(x.not)||m(x.metin)).map(x=>({b,x}))).slice(0,40):[];
  return band("arsiv")+`<div class="wrap"><div class="search"><input id="a-q" type="search" placeholder="Görev, iş ya da not ara" value="${esc(aq)}" aria-label="Arşivde ara"><select id="a-y" class="btn" aria-label="Yıl"><option value="">Bütün yıllar</option>${years.map(y=>`<option ${ay===y?"selected":""}>${y}</option>`).join("")}</select></div>
  ${W.length?`<div class="card"><h2>Biten işler <small>${W.length}</small></h2><div class="works">${W.map(isCard).join("")}</div></div>`:""}
  ${N.length?`<div class="card"><h2>Notlarda geçenler</h2>${N.map(w=>`<div class="arc-it"><span class="dot" style="--c:${col(w)}"></span><a href="#is-${esc(w.id)}">${esc(w.ad)}</a></div>`).join("")}</div>`:""}
  ${KB.length?`<div class="card"><h2>Okunan kitaplar <small>${KB.length}</small></h2>${KB.map(k=>`<div class="arc-it"><span class="dot" style="--c:${RENK.lacivert}"></span><span><b>${esc(k.ad)}</b> <span class="muted">${esc(k.yazar||"")}</span></span><small>${k.bitis?esc(fmt(k.bitis.slice(0,10))):""}</small></div>`).join("")}</div>`:""}
  ${BB.length?`<div class="card"><h2>Okunan belgeler <small>${BB.length}</small></h2>${BB.map(b=>`<div class="arc-it"><span class="dot" style="--c:${RENK.mor}"></span><a href="#oku-${esc(b.id)}"><b>${esc(b.ad)}</b></a><small>${b.bitis?esc(fmt(b.bitis.slice(0,10))):""}</small></div>`).join("")}</div>`:""}
  ${HL.length?`<div class="card"><h2>Okuma notlarında geçenler <small>${HL.length}</small></h2>${HL.map(({b,x})=>`<div class="arc-it"><span class="dot" style="--c:${x.renk||"#facc15"}"></span><a href="#oku-${esc(b.id)}~${esc(x.id)}">${esc((x.not||x.metin||"").slice(0,120))}</a><small>${esc(b.ad)} · s. ${x.p}</small></div>`).join("")}</div>`:""}
  <div class="card"><h2>Tamamlanan görevler <small>${G.length}</small></h2>${G.length?Object.keys(byD).sort().reverse().map(k=>`<div class="arc-m">${esc(fmtS(k))} ${k.slice(0,4)}, ${esc(WD[P(k).getDay()])}</div>${byD[k].map(g=>{const w=isBy(g.is)||{};return `<div class="arc-it"><span class="dot" style="--c:${col(w)}"></span><span>${esc(g.ad)}</span><small>${esc(w.ad||"")}${bitSaat(g)?" · "+bitSaat(g):""}${g.tarih&&g.tarih!==k?` · plan: ${esc(fmtS(g.tarih))}`:""}</small><button type="button" class="btn quiet" data-act="geri" data-id="${g.id}">Geri al</button></div>${gunlukSatir(g)}`}).join("")}`).join(""):`<div class="empty">${q?"Aramaya uyan kayıt yok.":"Tamamlanan görevler burada birikecek."}</div>`}</div></div>`}

function vGiris(){return `<div class="login"><div class="login-b">Mecmûa</div><div class="card"><h1>Giriş yap</h1><p class="muted" style="margin:0">Sana tanımlanan e-posta ve şifreyle gir.</p>
  <form id="f-giris" style="display:flex;flex-direction:column;gap:10px"><label class="f">Kullanıcı adı ya da e-posta<input id="g-mail" type="text" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" required></label><label class="f">Şifre<input id="g-pass" type="password" autocomplete="current-password" required></label><div id="g-msg" class="msg" hidden></div><button class="btn main" id="g-sub">Giriş yap</button><button type="button" class="btn quiet" id="g-unut">Şifremi unuttum</button></form></div></div>`}
function vYabanci(){return `<div class="login"><div class="login-b">Mecmûa</div><div class="card"><h1>Bu site kişiseldir</h1><p class="muted" style="margin:0">Mecmûa yalnızca davet edilen hesaplarla açılır. Davet edildiysen, seni ekleyen kişiye hangi e-postayla eklendiğini sor. Silsiletü'l-Lisan'a <a href="${SILSILE}">buradan</a> gidebilirsin.</p><button type="button" class="btn" data-act="cikis">Çıkış yap</button></div></div>`}

function render(){setTimeout(odCiz);if(yetimKaydet&&known){yetimKaydet=false;setTimeout(save)}parse();const m=$("main");
  if(CFG&&!known){m.innerHTML=`<div class="login"><div class="login-b">Mecmûa</div><p class="muted" style="text-align:center">Açılıyor…</p></div>`;drawNav();return}
  if(CFG&&!user){if(route!=="giris"){want=location.hash.slice(1)||want;history.replaceState(null,"","#giris");route="giris"}m.innerHTML=vGiris();drawNav();bindLogin();return}
  if(user&&!member){m.innerHTML=vYabanci();drawNav();return}
  if(route==="kisiler"){if(isOwner(user)){m.innerHTML=band("kisiler")+`<div class="wrap" id="kisi-root"><div class="empty">Yükleniyor…</div></div>`;drawNav();drawKisiler()}else go("bugun");return}
  if(route==="giris"){history.replaceState(null,"","#bugun");route="bugun"}
  migrate();document.body.classList.toggle("reading",route==="oku");
  if(route==="oku"){if($("rd")&&R.b&&R.b.id===arg&&!okFocus){drawNav();return}m.innerHTML=vOku();drawNav();document.title=((bBy(arg)||{}).ad||"Belge")+" · Mecmûa";okuInit(arg,okFocus);return}
  if(location.hash.startsWith("#gorev-")){const g=gBy(arg);if(g){hl=g.id;if((g.alt||[]).length)OPN.add(g.id);route="is";arg=g.is;
    m.innerHTML=g.tarih===today()?vBugun():vIs()}else m.innerHTML=vBugun()}
  else m.innerHTML=route==="plan"?vPlan():route==="is"?vIs():route==="takvim"?vTakvim():route==="hafta"?vHafta():route==="arsiv"?vArsiv():route==="okuma"?vOkuma():vBugun();
  drawNav();document.title=(route==="is"?(isBy(arg)||{}).ad||"İş":(PAGES[route]||PAGES.bugun)[0])+" · Mecmûa";
  if(hl){const e=$("g-"+hl);if(e)setTimeout(()=>e.scrollIntoView({block:"center",behavior:"smooth"}),60)}}
let want=null;

// --- Plan: hedefin üzerine gelince bağlı işler vurgulanır
document.addEventListener("mouseover",e=>{const g=e.target.closest&&e.target.closest(".goal[data-hg]");const id=g?g.dataset.hg:"";document.querySelectorAll(".work.lk").forEach(x=>{if(x.dataset.hg!==id)x.classList.remove("lk")});if(id)document.querySelectorAll(`.work[data-hg="${CSS.escape(id)}"]`).forEach(x=>x.classList.add("lk"))});
// --- Olaylar
function toast(t){let e=$("toast");if(!e){e=document.createElement("div");e.id="toast";e.className="toast";e.setAttribute("role","status");document.body.appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,2200)}
function setDone(id,v){const g=gBy(id);if(!g)return;if(v){tamamla(g,"bitti");return}setDurum(g,"yapilacak");save();render()}
document.addEventListener("change",e=>{const t=e.target;
  if(t.dataset.done){setDone(t.dataset.done,t.checked);return}
  if(t.dataset.ardone){arDone(t.dataset.ardone,t.checked);return}
  if(t.dataset.mv){const [k,id]=t.dataset.mv.split("|"),d=t.value;if(!d)return;if(k==="a")arTasi(id,d);else{const g=gBy(id);if(g&&g.tarih!==d){g.tarih=d;save();render();toast(`${rel(d)} gününe taşındı`)}}return}
  if(t.dataset.alt){const [id,i]=t.dataset.alt.split("|");const g=gBy(id);if(!g)return;g.alt[+i].done=t.checked;g.son=nowISO();const all=g.alt.every(a=>a.done),any=g.alt.some(a=>a.done);if(all&&!g.done){g.alt[+i].done=false;tamamla(g,"bitti");return}else if(!all){if(g.done){g.done=false;g.bitis=""}g.durum=any?"devam":(g.durum==="bitti"?"yapilacak":g.durum)}save();render();return}
  if(t.dataset.st){const g=gBy(t.dataset.st);if(!g)return;if(t.value==="bitti"&&!g.done){tamamla(g,"bitti");return}setDurum(g,t.value);save();render();return}
  if(t.id==="a-y"){ay=t.value;render()}});
let qT=null;
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="is-not"){const w=isBy(t.dataset.is);if(w){w.defter=t.value;clearTimeout(qT);qT=setTimeout(save,500)}}
  if(t.id==="a-q"){aq=t.value;clearTimeout(qT);qT=setTimeout(()=>{const p=t.selectionStart;render();const n=$("a-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},250)}});
document.addEventListener("click",e=>{
  const op=e.target.closest("[data-op]");if(op&&!op.disabled){const id=op.dataset.op;OPN.has(id)?OPN.delete(id):OPN.add(id);hl=null;render();return}
  const pf=e.target.closest("[data-pf]");if(pf){planF=pf.dataset.pf;render();return}
  const a=e.target.closest("[data-act]");
  if(!e.target.closest("#acc")){const mm=$("acc-menu");if(mm)mm.hidden=true}
  if(e.target.closest("#acc-me")){const mm=$("acc-menu");mm.hidden=!mm.hidden;$("acc-me").setAttribute("aria-expanded",!mm.hidden);return}
  if(!a)return;const act=a.dataset.act;
  if(act==="cikis"){logout();return}
  if(act==="ayar"){const d=$("drw");if(d){d.hidden=false;requestAnimationFrame(()=>d.classList.add("on"));const i=d.querySelector("input");if(i)i.focus()}return}
  if(act==="ayarkapat"){closeDrw();return}
  if(act==="gufte"){openGufte(a.dataset.e);return}
  if(act==="gufkapat"){closeGufte();return}
  if(act==="gufduz"){openGufte(a.dataset.e,true);return}
  if(act==="gufvaz"){openGufte(a.dataset.e);return}
  if(act==="hsil"){const mm=$("acc-menu");if(mm)mm.hidden=true;hsAc();return}
  if(act==="aktar"){const mm=$("acc-menu");if(mm)mm.hidden=true;aktarAc();return}
  if(act==="gsac"||act==="gsnow"){const mm=$("acc-menu");if(mm)mm.hidden=true}
  if(act==="kaydir"){kzAc(a.dataset.id);return}
  if(act==="issil"){a.hidden=true;const o=$("sil-onay");o.hidden=false;o.querySelector('[data-act=issilvaz]').focus();return}
  if(act==="issilvaz"){$("sil-onay").hidden=true;const b=document.querySelector('[data-act=issil]');b.hidden=false;b.focus();return}
  if(act==="issilevet"){isSil(a.dataset.id);return}
  if(act==="ilkgorev"){ls.set(LK,a.dataset.id);openAdd();return}
  if(act==="ekle"){openAdd(a.dataset.tarih);return}
  if(act==="mv"){const i=a.parentNode.querySelector(".mv-in");try{i.showPicker()}catch(x){i.classList.add("on");i.focus()}return}
  if(act==="wk"){const n=+a.dataset.n;wk=n?addD(wk,n):monday(today());render();return}
  if(act==="hw"){const n=+a.dataset.n;hw=n?addD(hw,n):monday(today());render();return}
  if(act==="geri"){const g=gBy(a.dataset.id);if(g){setDurum(g,"devam");save();render();toast("Görev geri alındı")}return}
  if(act==="bugune"){const g=gBy(a.dataset.id);if(g){g.tarih=today();save();render();toast("Bugüne alındı")}return}
  if(act==="hbitir"){const h=S.hedefler.find(x=>x.id===a.dataset.id);if(h){h.bitti=today();save();render();toast("Hedef tamamlandı olarak işaretlendi")}return}
  if(act==="gsil"){if(a.dataset.ok){S.gorevler=S.gorevler.filter(g=>g.id!==a.dataset.id);save();render();toast("Görev silindi")}else{a.dataset.ok="1";a.classList.add("ask");setTimeout(()=>{if(a.isConnected){delete a.dataset.ok;a.classList.remove("ask")}},3000)}return}
});
document.addEventListener("submit",e=>{const f=e.target;if(!f.id||!f.id.startsWith("f-")||f.id==="f-giris")return;e.preventDefault();const d=Object.fromEntries(new FormData(f).entries());
  if(f.id==="f-gufte"){const e=f.dataset.e,t=(d.t||"").replace(/\r/g,"").replace(/\n{3,}/g,"\n\n").trim();S.gufte=S.gufte||{};if(t)S.gufte[e]=t;else delete S.gufte[e];save();render();openGufte(e);toast(t?"Güfte kaydedildi":"Güfte kaldırıldı");return}
  if(f.id==="f-hedef"){S.hedefler.push({id:uid(),ad:d.ad.trim(),tarih:d.tarih||"",not:(d.not||"").trim(),olusma:today()});save();render();toast("Hedef eklendi")}
  if(f.id==="f-kaydir"){const w=isBy(f.dataset.is);if(!w)return;const L=kzAday(w);const N=kzN(f,L);if(N&&L.length)kzUygula(w,L,N);return}
  if(f.id==="f-ilk"){const ad=(d.ad||"").trim();if(!ad)return;const w={id:uid(),ad,kalip:d.kalip||"serbest",durum:"aktif",renk:ILK_RENK[S.isler.length%ILK_RENK.length],hedef:"",url:"",not:"",acik:false,olusma:today()};S.isler.push(w);ls.set(LK,w.id);save();render();toast("İş açıldı · şimdi ilk görevini ekle");setTimeout(()=>openAdd(),60);return}
  if(f.id==="f-is"){const w={id:uid(),ad:d.ad.trim(),kalip:d.kalip,durum:"aktif",renk:d.renk||"turkuaz",hedef:d.hedef||"",url:(d.url||"").trim(),not:(d.not||"").trim(),acik:false,olusma:today()};S.isler.push(w);save();go("is-"+w.id);toast("İş açıldı")}
  if(f.id==="f-isduz"){const w=isBy(f.dataset.is);if(w){Object.assign(w,{ad:d.ad.trim(),durum:d.durum,hedef:d.hedef,kalip:d.kalip,url:(d.url||"").trim(),not:(d.not||"").trim(),renk:d.renk||w.renk});if(w.durum==="bitti"&&!w.bitis)w.bitis=today();save();render();toast("Kaydedildi")}}
  if(f.id==="f-gorev"){const n=Math.max(1,Math.min(120,+d.kac||1)),step=+d.tekrar||0;const alt=(d.alt||"").split("\n").map(s=>s.trim()).filter(Boolean).map(s=>{const [t,h]=s.split("|").map(x=>x.trim());return{t,h:h||"",done:false}});
    for(let i=0;i<(step?n:1);i++)S.gorevler.push({id:uid(),is:f.dataset.is,ad:d.ad.trim(),tarih:addD(d.tarih,i*step),min:+d.min||0,h:(d.h||"").trim(),not:(d.not||"").trim(),alt:alt.map(a=>({...a})),done:false,durum:"yapilacak"});
    ls.set(LK,f.dataset.is);save();render();toast(step&&n>1?`${n} görev eklendi`:"Görev eklendi")}
  if(f.id==="f-hizli"){const t=(d.ad||"").trim();if(!t)return;if(d.is!=="arapca"&&!isBy(d.is))d.is=genelIs().id;if(d.is==="arapca"&&arapca()){arEkle(d.tarih||today(),t,+d.min||0);ls.set(LK,d.is);closeAdd();return}S.gorevler.push({id:uid(),is:d.is,ad:t,tarih:d.tarih||today(),min:+d.min||0,h:"",not:"",alt:[],done:false,durum:"yapilacak"});ls.set(LK,d.is);save();closeAdd();render();toast(`${(isBy(d.is)||{}).ad||""} işine eklendi · ${rel(d.tarih||today())}`)}
});
// Hızlı ekle
function openAdd(tarih){closeAdd();const act=S.isler.filter(w=>w.durum!=="bitti");const last=ls.get(LK);const sel=act.some(w=>w.id===last)?last:(act[0]||{}).id;
  const d=document.createElement("div");d.className="dlg";d.id="dlg";d.innerHTML=`<form class="dlg-c" id="f-hizli" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h2 id="dlg-t">Hızlı ekle</h2><label class="f">Ne yapılacak?<input class="big" name="ad" required autocomplete="off" placeholder="Ör. Haftalık okuma planını gözden geçir"></label>
   <div class="row"><label class="f">İş<select name="is">${act.length?act.map(w=>`<option value="${esc(w.id)}" ${w.id===sel?"selected":""}>${esc(w.ad)}</option>`).join(""):`<option value="">Genel (kendiliğinden açılır)</option>`}</select></label><label class="f">Tarih<input type="date" name="tarih" value="${tarih||today()}"></label><label class="f" style="flex:0 1 100px">Süre (dk)<input type="number" name="min" min="0" step="5"></label></div>
   ${act.length?"":`<p class="dlg-n">Henüz bir işin yok. Bu görev “Genel” işine eklenecek. Görevlerini ayrı işlerde toplamak istersen önce Bugün sayfasından bir iş aç.</p>`}<div class="row end"><button type="button" class="btn quiet" data-x>Vazgeç</button><button class="btn main">Ekle</button></div></form>`;
  document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))closeAdd()});d.querySelector("input").focus()}
function closeDrw(){const d=$("drw");if(d){d.classList.remove("on");setTimeout(()=>{d.hidden=true},200)}}
function closeAdd(){const d=$("dlg");if(d)d.remove()}
addEventListener("keydown",e=>{if(e.key==="Escape"){closeAdd();closeDrw();closeGufte();const p=$("rd-pop");if(p)p.hidden=true}});
$("add-b").onclick=()=>openAdd();

// --- Giriş
function bindLogin(){const f=$("f-giris");if(!f)return;const msg=(t,ok)=>{const e=$("g-msg");e.hidden=!t;e.textContent=t||"";e.classList.toggle("ok",!!ok)};
  const ERR={"auth/invalid-email":"E-posta adresi geçersiz.","auth/invalid-credential":"Kullanıcı adı ya da şifre hatalı.","auth/wrong-password":"Kullanıcı adı ya da şifre hatalı.","auth/user-not-found":"Bu e-postayla bir hesap yok.","auth/too-many-requests":"Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.","auth/network-request-failed":"İnternet bağlantısı yok.","auth/unauthorized-domain":"Bu adres Firebase'de izinli değil (Authorized domains).","auth/popup-closed-by-user":"","auth/cancelled-popup-request":"","auth/popup-blocked":"Tarayıcı giriş penceresini engelledi; yönlendirmeyle deneniyor…","auth/account-exists-with-different-credential":"Bu e-posta başka bir giriş yöntemiyle kayıtlı; e-posta ve şifreyle gir."};
  const mail=()=>{const v=$("g-mail").value.trim();return ALIAS[v.toLocaleLowerCase("tr")]||v};
  f.onsubmit=async e=>{e.preventDefault();if(!auth)return;$("g-sub").disabled=true;msg("");try{await auth.signInWithEmailAndPassword(mail(),$("g-pass").value)}catch(x){msg(ERR[x&&x.code]||"Giriş yapılamadı.")}finally{const b=$("g-sub");if(b)b.disabled=false}};
  $("g-unut").onclick=async()=>{const m=mail();if(!m){msg("Önce kullanıcı adını ya da e-postanı yaz.");return}try{await auth.sendPasswordResetEmail(m);msg("Şifre belirleme bağlantısı e-postana gönderildi. Gelen bağlantıdan yeni şifreni belirle, sonra buradan gir.",true)}catch(x){msg(ERR[x&&x.code]||"Gönderilemedi.")}}}
async function logout(){if(pushT)await push();[VK,TK,UK,AK].forEach(ls.del);try{await auth.signOut()}catch(e){}location.hash="giris";location.reload()}

/*__OKUMA__*/

// --- Kişiler (yalnız sahip): davet listesi mecmua_izin/{eposta}
async function drawKisiler(){const r=$("kisi-root");if(!r)return;let L=[];
  try{const q=await db.collection("mecmua_izin").get();L=q.docs.map(d=>Object.assign({mail:d.id},d.data()))}catch(e){r.innerHTML=`<div class="note">Liste okunamadı. Firestore kurallarına mecmua_izin bölümünün eklendiğinden emin ol.</div>`;return}
  L.sort((a,b)=>(a.eklenme||"")<(b.eklenme||"")?-1:1);
  r.innerHTML=`<div class="card"><h2>Davetli kişiler <small>${L.length}</small></h2>${L.length?L.map(k=>`<div class="arc-it"><span><b>${esc(k.ad||k.mail)}</b> <span class="muted">${esc(k.mail)}</span></span><small>${esc(k.eklenme?fmtS(k.eklenme):"")}</small><button type="button" class="btn quiet" data-act="kisifre" data-mail="${esc(k.mail)}">Şifre sıfırlama bağlantısı gönder</button><button type="button" class="btn quiet warn" data-act="kisil" data-mail="${esc(k.mail)}">Erişimi kaldır</button></div>`).join(""):`<div class="empty">Henüz kimse eklenmedi.</div>`}</div>
  <div class="card"><h2>Kişi ekle</h2><form id="f-kisi" style="display:flex;flex-direction:column;gap:10px"><div class="row"><label class="f">Ad<input name="ad" required placeholder="Ör. Deniz"></label><label class="f">E-posta<input name="mail" type="email" required autocomplete="off" placeholder="ad@ornek.com"></label><label class="f">Şifre (en az 6 karakter)<input name="pass" type="text" minlength="6" required autocomplete="off"></label></div>
   <p class="muted" style="margin:0;font-size:13.5px">Kişi kendi boş alanıyla başlar; senin işlerini, görevlerini ve notlarını göremez. Belirlediğin şifreyi ona kendin ilet; ilk girişten sonra hesap menüsünden değiştirebilir. Başka bir yerde (ör. Silsiletü\'l-Lisan) zaten hesabı olan bir e-posta eklenemez; o kişi için başka bir e-posta kullan.</p>
   <div id="k-msg" class="msg" hidden></div><div class="row end"><button class="btn main" id="k-sub">Kişiyi ekle</button></div></form></div>`}
async function addKisi(d){const msg=(t,okk)=>{const e=$("k-msg");if(e){e.hidden=!t;e.textContent=t||"";e.classList.toggle("ok",!!okk)}};
  const mail=String(d.mail||"").trim().toLowerCase(),pass=String(d.pass||"");if(!mail)return;$("k-sub").disabled=true;msg("");
  let note="";
  if(pass){try{const sec=firebase.apps.find(a=>a.name==="davet")||firebase.initializeApp(CFG,"davet");const sa=sec.auth();const c=await sa.createUserWithEmailAndPassword(mail,pass);try{await c.user.updateProfile({displayName:String(d.ad||"").trim()})}catch(x){}await sa.signOut();note="Hesap şifreyle açıldı."}
    catch(x){if(x&&x.code==="auth/email-already-in-use"){msg("Bu e-postayla zaten bir hesap var (ör. Silsiletü'l-Lisan). Şifresini sen belirleyemeyeceğin için eklenmedi; başka bir e-posta kullan.");$("k-sub").disabled=false;return}else if(x&&x.code==="auth/weak-password"){msg("Şifre en az 6 karakter olmalı.");$("k-sub").disabled=false;return}else{msg("Hesap açılamadı. "+(x&&x.code?`(${x.code})`:""));$("k-sub").disabled=false;return}}}
  else{msg("Şifre gerekli.");$("k-sub").disabled=false;return}
  try{await db.collection("mecmua_izin").doc(mail).set({ad:String(d.ad||"").trim(),eklenme:today(),ekleyen:user.email})}catch(x){msg("Davet kaydedilemedi. Firestore kurallarını kontrol et.");$("k-sub").disabled=false;return}
  await drawKisiler();toast(`${d.ad||mail} eklendi. ${note}`)}
async function delKisi(mail){try{await db.collection("mecmua_izin").doc(mail).delete();toast("Erişim kaldırıldı")}catch(e){toast("Kaldırılamadı")}drawKisiler()}
document.addEventListener("submit",async e=>{const f=e.target;
  if(f.id==="f-kisi"){e.preventDefault();addKisi(Object.fromEntries(new FormData(f).entries()))}
  if(f.id==="f-sifre"){e.preventDefault();const p=new FormData(f).get("p");try{await user.updatePassword(p);toast("Şifre değiştirildi")}catch(x){toast(x&&x.code==="auth/requires-recent-login"?"Güvenlik için çıkış yapıp tekrar gir, sonra yeniden dene.":"Şifre değiştirilemedi")}const mm=$("acc-menu");if(mm)mm.hidden=true}});
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(!a)return;
  if(a.dataset.act==="sifre"){const f=$("f-sifre");if(f){f.hidden=!f.hidden;e.stopPropagation()}}
  if(a.dataset.act==="kisifre"){const m=a.dataset.mail;a.disabled=true;auth.sendPasswordResetEmail(m).then(()=>{toast(`Bağlantı gönderildi: ${m}. Gelmezse gereksiz klasörüne baksın.`);a.textContent="Gönderildi"}).catch(x=>{a.disabled=false;toast(x&&x.code==="auth/user-not-found"?"Bu e-postayla hesap yok. Erişimi kaldırıp şifreyle yeniden ekle.":x&&x.code==="auth/too-many-requests"?"Çok fazla deneme. Biraz sonra tekrar dene.":"Gönderilemedi"+(x&&x.code?` (${x.code})`:""))})}
  if(a.dataset.act==="kisil"){if(a.dataset.ok)delKisi(a.dataset.mail);else{a.dataset.ok="1";a.textContent="Kaldırmak için tekrar bas";setTimeout(()=>{if(a.isConnected){delete a.dataset.ok;a.textContent="Erişimi kaldır"}},3000)}}});

/*__ODAK__*/
/*__ARA__*/
/*__DEVAM__*/
/*__KAYDIR__*/
/*__AKTAR__*/
/*__GOOGLE__*/
/*__HESAP__*/
/*__OLCEK__*/

// --- Başlat
load();parse();
if(!CFG){known=true;user={displayName:"Berkay",email:OWNERS[0],uid:"yerel"};member=true;render()}
else{
  if(ls.get(UK)){user=null}
  render();
  const V="10.12.2",base=`https://www.gstatic.com/firebasejs/${V}/`;
  const js=s=>new Promise((ok,no)=>{const e=document.createElement("script");e.src=base+s;e.onload=ok;e.onerror=no;document.head.appendChild(e)});
  js("firebase-app-compat.js").then(()=>Promise.all([js("firebase-auth-compat.js"),js("firebase-firestore-compat.js")])).then(()=>{
    firebase.initializeApp(CFG);auth=firebase.auth();db=firebase.firestore();try{auth.languageCode="tr"}catch(e){}
    auth.onAuthStateChanged(async u=>{user=u;member=u?await checkMember(u):false;if(member)await pull(u);known=true;
      if(u&&want&&want!=="giris"){const w=want;want=null;location.hash=w;return}render()})
  }).catch(()=>{known=true;$("main").innerHTML=`<div class="login"><div class="card"><h1>Bağlantı kurulamadı</h1><p class="muted">Giriş servisine ulaşılamadı. İnternet bağlantını kontrol edip sayfayı yenile.</p></div></div>`})
}
})();
