// ===== Eşitleme: cihazların kayıtlarını birleştirerek kaydetme, çıkışta koruma, yedek indirme =====
// "Taban": buluttaki belgenin bu cihazın en son gördüğü hali (BK, zamanı BTK). Kaydederken taban, bu cihaz ve bulut
// üçlü karşılaştırılır; her iki tarafın değişikliği korunur. Bulut belgesinin biçimi değişmez: {veri, updated}.
const BK="mecmua-taban",BTK="mecmua-taban-zaman",BEK="mecmua-bekleyen-";
const nesne=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const coz=s=>{try{return s?JSON.parse(s):undefined}catch(e){return undefined}};
const kopya=x=>JSON.parse(JSON.stringify(x));
function esit(a,b){if(a===b)return true;
  if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>esit(x,b[i]));
  if(nesne(a)&&nesne(b))return [...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>esit(a[k],b[k]));
  return false}
const kimlikli=L=>Array.isArray(L)&&L.every(x=>nesne(x)&&x.id!=null);
const METIN=new Set(["not","defter"]);
// t: taban, y: bu cihaz, u: bulut. yy: aynı alan iki yerde de değiştiyse bu cihazınki mi geçerli?
function birlestir(t,y,u,yy,ad){
  if(esit(y,u))return y;if(esit(t,y))return u;if(esit(t,u))return y;
  if(y===undefined)return u;if(u===undefined)return y; // biri sildi, diğeri değiştirdi: değişen kalır
  if(Array.isArray(y)&&Array.isArray(u))return kimlikli(y)&&kimlikli(u)?listeBirlestir(kimlikli(t)?t:[],y,u,yy):duzListe(Array.isArray(t)?t:null,y,u,yy);
  if(nesne(y)&&nesne(u)){const T=nesne(t)?t:{},S={};
    new Set([...Object.keys(u),...Object.keys(y)]).forEach(k=>{const v=birlestir(T[k],y[k],u[k],yy,ad==="gufte"?"not":k);if(v!==undefined)S[k]=v});
    // Durum, tamamlanma ve bitiş birlikte anlamlıdır: çakışırsa üçü aynı taraftan alınır
    if("durum" in y&&"durum" in u&&!esit(T.durum,y.durum)&&!esit(T.durum,u.durum)){const K=yy?y:u;["durum","done","bitis"].forEach(k=>{if(k in K)S[k]=K[k];else delete S[k]})}
    return S}
  // İki cihazda da değişen uzun metinlerin ikisi de saklanır
  if(METIN.has(ad)&&typeof t==="string"&&typeof y==="string"&&typeof u==="string"){if(y.includes(u))return y;if(u.includes(y))return u;const [a,b]=yy?[y,u]:[u,y];return a+"\n\n[Diğer cihazda yazılan]\n"+b}
  return yy?y:u}
function listeBirlestir(t,y,u,yy){const m=L=>new Map(L.map(x=>[x.id,x]));const T=m(t),Y=m(y),U=m(u);const sira=L=>L.map(x=>x.id);
  const [A,B]=esit(sira(t),sira(y))||!t.length?[sira(u),sira(y)]:[sira(y),sira(u)];
  const O=[...new Set(A)];B.forEach((id,i)=>{if(O.includes(id))return;const p=i?O.indexOf(B[i-1]):-1;O.splice(p+1,0,id)});
  return O.map(id=>birlestir(T.get(id),Y.get(id),U.get(id),yy)).filter(x=>x!==undefined)}
// Kimliği olmayan listeler (alt çalışmalar, oturumlar, kısa notlar)
function duzListe(t,y,u,yy){if(t&&t.length===y.length&&t.length===u.length)return t.map((x,i)=>birlestir(x,y[i],u[i],yy));
  const eksi=(A,B)=>{const K=B.map(x=>JSON.stringify(x));return A.filter(x=>{const i=K.indexOf(JSON.stringify(x));if(i<0)return true;K.splice(i,1);return false})};
  const kalan=eksi(u,eksi(t||[],y));return [...kalan,...eksi(eksi(y,t||[]),kalan)]}
// Sonucu S'ye yerinde yazar: açık okuyucu ve bekleyen "Geri al" aynı kayıt nesnelerini tutmaya devam eder
function yerlestir(h,k){Object.keys(h).forEach(a=>{if(!(a in k))delete h[a]});Object.keys(k).forEach(a=>{h[a]=yerles(h[a],k[a])});return h}
function yerles(a,b){if(esit(a,b))return a;if(nesne(a)&&nesne(b))return yerlestir(a,b);
  if(kimlikli(a)&&kimlikli(b)){const M=new Map(a.map(x=>[x.id,x]));const L=b.map(x=>M.has(x.id)?yerlestir(M.get(x.id),x):x);a.length=0;L.forEach(x=>a.push(x));return a}
  return b}

let sonVK=null; // bu sekmenin yerel depoda en son gördüğü kayıt
function yaz(t){const s=JSON.stringify(S);ls.set(VK,s);sonVK=s;ls.set(TK,String(t||Date.now()))}
function tabanYaz(v,t){ls.set(BK,v);ls.set(BTK,String(t));if(ls.get(BK)!==v||ls.get(BTK)!==String(t)){ls.del(BK);ls.del(BTK)}}
function al(k){yerlestir(S,kopya(k));duzelt()}
// Aynı tarayıcıda açık başka bir sekmenin yazdıklarını kat
function sekmeAl(){if(!user||ls.get(UK)!==user.uid)return false;const v=ls.get(VK);if(!v||v===sonVK||!sonVK)return false;const o=coz(v);if(!o)return false;
  al(birlestir(coz(sonVK),kopya(S),o,true));sonVK=v;return true}
// Buluta henüz gitmemiş değişiklik var mı?
function kirli(){const t=coz(ls.get(BK));if(t)return !esit(t,kopya(S));
  return +(ls.get(TK)||0)>0&&["hedefler","isler","gorevler","kitaplar","belgeler","kategoriler"].some(k=>(S[k]||[]).length)}
let sira=Promise.resolve();
const sirayla=f=>{const p=sira.then(f);sira=p.catch(()=>{});return p};
const sureli=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("sure")),ms))]);
let denemeT=null,deneme=0;
function sonraDene(){setSync("Bu cihazda kayıtlı; bağlantı gelince buluta gönderilecek");clearTimeout(denemeT);denemeT=setTimeout(push,Math.min(120000,5000*2**deneme++))}
function push(){clearTimeout(pushT);pushT=null;return sirayla(gonder)}
async function gonder(){if(!user||!db||!member||hsSiliniyor)return false;const u=user.uid;
  sekmeAl();if(!kirli()){setSync("Kaydedildi");return true}
  if(navigator.onLine===false){sonraDene();return false}
  const veri=JSON.stringify(S),yt=+(ls.get(TK)||0),t=coz(ls.get(BK)),tt=+(ls.get(BTK)||0),ref=db.collection("mecmua").doc(u);let r;
  try{r=await sureli(db.runTransaction(async tx=>{const d=await tx.get(ref);let v=veri,z=Date.now();
      if(d.exists){const b=d.data();z=Math.max(z,(b.updated||0)+1);if(!t||b.updated!==tt)v=JSON.stringify(birlestir(t,JSON.parse(veri),JSON.parse(b.veri),yt>=(b.updated||0)))}
      tx.set(ref,{veri:v,updated:z});return{v,z}}),20000)}
  catch(e){if(user&&user.uid===u)sonraDene();return false}
  if(!user||user.uid!==u)return false;
  deneme=0;clearTimeout(denemeT);sekmeAl();
  if(r.v!==veri)al(birlestir(JSON.parse(veri),kopya(S),JSON.parse(r.v),true));
  if(+(ls.get(BTK)||0)<=r.z)tabanYaz(r.v,r.z);
  yaz(kirli()?0:r.z);setSync("Kaydedildi");if(r.v!==veri)tazeCiz();
  if(kirli()&&!pushT)pushT=setTimeout(push,1200);return true}
async function pull(u){await sirayla(()=>cek(u));if(member&&user&&user.uid===u.uid&&kirli())push()}
async function cek(u){if(hsSiliniyor)return;
  if(ls.get(UK)!==u.uid){const e=ls.get(UK);if(e&&S&&kirli())sakla(e);
    const b=coz(ls.get(BEK+u.uid));[VK,TK,BK,BTK].forEach(ls.del);S=(b&&coz(b.v))||seedBos();duzelt();
    if(b){yaz(b.t);if(b.b)tabanYaz(b.b,b.bt);if(ls.get(VK))ls.del(BEK+u.uid)}else sonVK=null;ls.set(UK,u.uid)}
  try{const r=await db.collection("users").doc(u.uid).get();if(r.exists){const d=r.data()&&r.data().data;if(d&&d["arapca-planim"])ls.set(AK,d["arapca-planim"])}}catch(e){}
  const once=ls.get(BTK);let d=null;try{d=await db.collection("mecmua").doc(u.uid).get()}catch(e){setSync("Buluta ulaşılamadı; bu cihazdaki kayıt kullanılıyor");return}
  if(!user||user.uid!==u.uid||ls.get(BTK)!==once)return; // bu sırada başka sekme eşitledi
  sekmeAl();if(!d.exists)return;
  const r=d.data(),b=coz(r.veri),t=coz(ls.get(BK)),yt=+(ls.get(TK)||0),z=r.updated||0;if(!b)return;
  if(t&&z===+once)return;
  if(t||yt>z)al(birlestir(t,kopya(S),b,yt>=z));else al(b);
  tabanYaz(r.veri,z);yaz(kirli()?yt:z)}
// Başka cihazdan gelen değişiklikleri göster; yazmakta olduğun bir şey varsa ekrana dokunma
function tazeCiz(){if(!known||!member||route==="oku"||route==="kisiler")return;const a=document.activeElement;
  if($("dlg")||(OD&&OD.acik)||["drw","gdrw","gpan"].some(k=>$(k)&&!$(k).hidden)||(a&&a.matches("textarea,select,input:not([type=checkbox])")))return;
  if([...document.querySelectorAll("#main input,#main textarea")].some(e=>!/^(checkbox|radio)$/.test(e.type)&&e.value!==e.defaultValue))return;
  render()}
let sonCek=Date.now();
async function tazele(){if(!known||!member||!user||!db||Date.now()-sonCek<10000)return;sonCek=Date.now();const o=JSON.stringify(S);await pull(user);if(JSON.stringify(S)!==o)tazeCiz()}
addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){if(pushT)push()}else tazele()});
addEventListener("pagehide",()=>{if(pushT)push()});
addEventListener("online",()=>{if(known&&member&&kirli()){deneme=0;push()}else tazele()});
addEventListener("storage",e=>{if(e.key===VK&&known&&member&&sekmeAl())tazeCiz()});

// --- Çıkış: buluta gitmemiş kayıt varsa silinmez
function sakla(kim){const s=JSON.stringify({v:JSON.stringify(S),t:+(ls.get(TK)||Date.now()),b:ls.get(BK),bt:ls.get(BTK)});ls.set(BEK+kim,s);return ls.get(BEK+kim)===s}
async function cikisYap(){clearTimeout(pushT);pushT=null;clearTimeout(denemeT);[VK,TK,UK,AK,BK,BTK].forEach(ls.del);try{await auth.signOut()}catch(e){}location.hash="giris";location.reload()}
let cikiyor=false;
async function logout(){if(cikiyor)return;cikiyor=true;
  try{sekmeAl();if(kirli()&&navigator.onLine!==false){toast("Son kayıtların buluta gönderiliyor…");try{await sureli(push().then(()=>kirli()&&push()),8000)}catch(e){}}
    if(kirli())cikisSor();else await cikisYap()}finally{cikiyor=false}}
function cikisSor(){closeAdd();const d=document.createElement("div");d.className="dlg";d.id="dlg";
  d.innerHTML=`<div class="dlg-c" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h2 id="dlg-t">Son kayıtların henüz buluta gitmedi</h2>
  <p class="dlg-n">Bağlantı kurulamadığı için son eklediklerin yalnız bu cihazda duruyor. Şimdi çıkarsan burada saklanır; bu cihazda yeniden giriş yaptığında hesabına eklenir. Başkalarının da kullandığı bir cihazdaysan bağlantı gelince çıkman daha iyi olur.</p>
  <div class="row end"><button type="button" class="btn quiet" data-x>Vazgeç</button><button type="button" class="btn" data-act="yedek">Yedek indir</button><button type="button" class="btn" data-act="cikis">Yeniden dene</button><button type="button" class="btn main" id="ck-sak">Sakla ve çık</button></div></div>`;
  document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))closeAdd()});
  $("ck-sak").onclick=()=>{if(sakla(user.uid))cikisYap();else toast("Bu cihazda yer kalmadığı için saklanamadı. Önce yedek indir.")};$("ck-sak").focus()}

// --- Yedek: bütün kayıtlar tek dosyada (PDF dosyalarının kendisi hariç)
function yedekIndir(){const b=new Blob([JSON.stringify({uygulama:"Mecmûa",bicim:1,tarih:nowISO(),veri:S},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`mecmua-yedek-${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast("Yedek indirildi. PDF dosyaları yedeğe girmez.")}
document.addEventListener("click",e=>{if(e.target.closest('[data-act="yedek"]'))yedekIndir()});
