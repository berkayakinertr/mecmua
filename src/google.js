// ===== Google Takvim / Google Görevler eşlemesi (tek yönlü: Mecmûa → Google) =====
// Ayar ve eşleşmeler S.google'da (cihazlar arasında ortak); erişim izni yalnız bu oturumda, bellekte tutulur.
// Takvim: kullanıcının Google hesabında ayrı bir "Mecmûa" takvimi açılır (calendar.app.created izni yalnız bu takvime erişir).
// Görevler: "Mecmûa" adında ayrı bir görev listesi açılır (tasks izni).
const GS_CAL="https://www.googleapis.com/auth/calendar.app.created",GS_TASK="https://www.googleapis.com/auth/tasks";
const GS_C="https://www.googleapis.com/calendar/v3",GS_T="https://tasks.googleapis.com/tasks/v1";
let gsTok=null,gsExp=0,gsKap="",gsCalis=false,gsZam=null,gsHata="";
const gsA=()=>S.google||null;
const gsKapsam=h=>[h!=="gorevler"&&GS_CAL,h!=="takvim"&&GS_TASK].filter(Boolean).join(" ");
const gsGecerli=()=>!!(gsTok&&Date.now()<gsExp-60000&&gsA()&&gsKap===gsKapsam(gsA().hedef));
function gsIzin(){const A=gsA();if(!A)return Promise.reject(new Error("kapali"));const sc=gsKapsam(A.hedef);
  return gisLoad().then(()=>new Promise((ok,no)=>{const c=google.accounts.oauth2.initTokenClient({client_id:GCID,scope:sc,login_hint:user&&user.email||"",
    callback:r=>{if(!r||r.error){no(new Error(r&&r.error||"izin"));return}if(google.accounts.oauth2.hasGrantedAllScopes&&!google.accounts.oauth2.hasGrantedAllScopes(r,...sc.split(" "))){no(new Error("eksik"));return}
      gsTok=r.access_token;gsExp=Date.now()+(+r.expires_in||3600)*1000;gsKap=sc;ok(gsTok)},error_callback:e=>no(new Error(e&&e.type||"izin"))});c.requestAccessToken({prompt:A.ok?"":"consent"})}))}
async function gsApi(met,url,body){const r=await fetch(url,{method:met,headers:Object.assign({Authorization:"Bearer "+gsTok},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
  if(r.status===401){gsTok=null;throw new Error("izin")}if(r.status===404||r.status===410)return {yok:true};
  if(!r.ok){let m="";try{const j=await r.json();m=(j.error&&(j.error.errors&&j.error.errors[0]&&j.error.errors[0].reason||j.error.status))||""}catch(e){}throw new Error("api:"+r.status+":"+m)}
  return r.status===204?{}:r.json().catch(()=>({}))}
// Eşlenecek öğeler: plandaki tarihli bütün görevler (+ sahip için Silsile'deki Arapça görevleri)
function gsIstenen(){const L=[];(S.gorevler||[]).forEach(g=>{if(!g.tarih)return;const w=isBy(g.is)||{};L.push({gid:g.id,ad:g.ad,d:g.tarih,done:!!g.done,min:+g.min||0,is:w.ad||"",not:g.not||"",h:"#gorev-"+g.id})});
  const p=typeof arapca==="function"&&arapca();if(p&&isBy("arapca"))[...new Set(p.days.map(D=>D.date))].forEach(d=>arapcaGun(d).forEach(x=>{if(x.id)L.push({gid:"ar:"+x.id,ad:x.t,d,done:!!x.done,min:+x.min||0,is:"Arapça",not:"",h:"#bugun"})}));
  return L}
const gsOz=x=>JSON.stringify([x.ad,x.d,x.done,x.min,x.is,x.not]);
const gsNot=x=>[[x.is,x.min?x.min+" dk":""].filter(Boolean).join(" · "),x.not,"Mecmûa: "+location.origin+location.pathname+x.h].filter(Boolean).join("\n\n");
const gsEtk=x=>({summary:(x.done?"✓ ":"")+x.ad,description:gsNot(x),start:{date:x.d},end:{date:addD(x.d,1)},transparency:"transparent",extendedProperties:{private:{mecmua:x.gid}}});
const gsGor=x=>({title:x.ad,notes:gsNot(x),due:x.d+"T00:00:00.000Z",status:x.done?"completed":"needsAction"});
async function gsHavuz(L,f,n){let i=0;await Promise.all(Array.from({length:Math.min(n,L.length)},async()=>{while(i<L.length){const x=L[i++];await f(x)}}))}
// Eşitle: eksikleri ekle, değişenleri güncelle, plandan kalkanları Google'dan sil
async function gsEsitle(etkilesim){const A=gsA();if(!A||gsCalis)return;if(!gsGecerli()){if(!etkilesim){gsCiz();return}try{await gsIzin()}catch(e){gsHata=e.message==="eksik"?"Google izinlerinin hepsi verilmedi; tekrar bağlanıp kutucukları işaretle.":"Google izni alınamadı.";gsCiz();return}}
  gsCalis=true;gsHata="";gsCiz();const takvim=A.hedef!=="gorevler",gorev=A.hedef!=="takvim";A.esler=A.esler||{};let n=0;
  try{
    if(takvim&&!A.takvimId){const c=await gsApi("POST",GS_C+"/calendars",{summary:"Mecmûa",description:"Mecmûa planından eşlenen görevler",timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Istanbul"});A.takvimId=c.id;Object.values(A.esler).forEach(e=>delete e.e)}
    if(gorev&&!A.listeId){const l=await gsApi("POST",GS_T+"/users/@me/lists",{title:"Mecmûa"});A.listeId=l.id;Object.values(A.esler).forEach(e=>delete e.t)}
    const I=gsIstenen(),var_=new Set(I.map(x=>x.gid));
    const yap=I.filter(x=>{const e=A.esler[x.gid];return !e||e.o!==gsOz(x)||(takvim&&!e.e)||(gorev&&!e.t)});
    await gsHavuz(yap,async x=>{const e=A.esler[x.gid]||{};const oz=gsOz(x);
      if(takvim){let r=e.e?await gsApi("PATCH",`${GS_C}/calendars/${encodeURIComponent(A.takvimId)}/events/${e.e}`,gsEtk(x)):null;if(!r||r.yok)r=await gsApi("POST",`${GS_C}/calendars/${encodeURIComponent(A.takvimId)}/events`,gsEtk(x));if(r&&r.yok){A.takvimId="";throw new Error("takvim-yok")}e.e=r.id}
      if(gorev){let r=e.t?await gsApi("PATCH",`${GS_T}/lists/${encodeURIComponent(A.listeId)}/tasks/${e.t}`,gsGor(x)):null;if(!r||r.yok)r=await gsApi("POST",`${GS_T}/lists/${encodeURIComponent(A.listeId)}/tasks`,gsGor(x));if(r&&r.yok){A.listeId="";throw new Error("liste-yok")}e.t=r.id}
      e.o=oz;A.esler[x.gid]=e;n++},3);
    const sil=Object.keys(A.esler).filter(k=>!var_.has(k));
    await gsHavuz(sil,async k=>{const e=A.esler[k];if(e.e&&A.takvimId)await gsApi("DELETE",`${GS_C}/calendars/${encodeURIComponent(A.takvimId)}/events/${e.e}`);if(e.t&&A.listeId)await gsApi("DELETE",`${GS_T}/lists/${encodeURIComponent(A.listeId)}/tasks/${e.t}`);delete A.esler[k];n++},3);
    A.ok=1;A.son=nowISO();A.imza=gsImza();if(etkilesim)toast(n?`Google'a eşitlendi · ${n} değişiklik`:"Google zaten güncel")}
  catch(e){const m=String(e.message||"");gsHata=m==="izin"?"Google izninin süresi doldu.":/takvim-yok|liste-yok/.test(m)?"Google'daki Mecmûa takvimi ya da listesi silinmiş; bir sonraki eşitlemede yeniden açılacak.":/accessNotConfigured|SERVICE_DISABLED|PERMISSION_DENIED/.test(m)?"Google Cloud'da Takvim ya da Görevler API'si açık değil.":/api:403/.test(m)?"Google erişimi reddetti (403).":"Google'a ulaşılamadı; biraz sonra tekrar dene."}
  finally{gsCalis=false;save();gsCiz()}}
const gsImza=()=>{let h=0;const s=gsIstenen().map(x=>x.gid+gsOz(x)).join("|");for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)};
// Her kayıttan sonra: izin geçerliyse ve plan değiştiyse birkaç saniye sonra eşitle
function gsDegisti(){const A=gsA();if(!A||gsCalis)return;clearTimeout(gsZam);gsZam=setTimeout(()=>{if(gsA()&&gsImza()!==gsA().imza){if(gsGecerli())gsEsitle(false);else gsCiz()}},3000)}
const gsBekliyor=()=>{const A=gsA();return !!A&&gsImza()!==A.imza};

// Hesap menüsündeki durum satırı ve ayar penceresi
function gsDurum(){const A=gsA();if(!A)return `<button type="button" class="btn" data-act="gsac">Google'a bağla</button>`;
  const ne=A.hedef==="takvim"?"Takvim":A.hedef==="gorevler"?"Görevler":"Takvim ve Görevler";
  return `<div class="gs-d"><span>Google ${ne}: ${gsCalis?"eşitleniyor…":gsHata?esc(gsHata):gsBekliyor()?"bekleyen değişiklik var":A.son?"güncel · "+esc(fmtS(A.son.slice(0,10)))+" "+esc(A.son.slice(11,16)):"henüz eşitlenmedi"}</span>${gsBekliyor()||gsHata?`<button type="button" class="btn" data-act="gsnow">Şimdi eşitle</button>`:""}<button type="button" class="btn quiet" data-act="gsac">Ayarlar</button></div>`}
function gsCiz(){const e=$("gs-durum");if(e)e.innerHTML=gsDurum();const p=$("gs-p");if(p)p.innerHTML=gsPanel()}
function gsPanel(){const A=gsA();const h=(A&&A.hedef)||"takvim";
  const sec=`<fieldset class="kz-m gs-h"><legend class="sr">Nereye eşlensin?</legend>${[["takvim","Google Takvim"],["gorevler","Google Görevler"],["ikisi","İkisi de"]].map(([k,t])=>`<label><input type="radio" name="gsh" value="${k}" ${h===k?"checked":""}><span>${t}</span></label>`).join("")}</fieldset>`;
  if(!GCID)return `<p class="dlg-n">Bu sitede Google bağlantısı yapılandırılmamış.</p>`;
  if(!A)return `<p class="dlg-n" style="background:none;padding:0">Mecmûa'daki planın Google'a tek yönlü yansır: eklediğin, taşıdığın, tamamladığın ya da sildiğin görevler Google'da da güncellenir. Google'da yaptığın değişiklik Mecmûa'ya gelmez.</p>
   ${sec}<ul class="gs-ac"><li><b>Google Takvim:</b> hesabında ayrı bir “Mecmûa” takvimi açılır; görevler tüm gün etkinliği olur, tamamlananların başına ✓ gelir. Mecmûa yalnız bu takvime erişebilir.</li><li><b>Google Görevler:</b> “Mecmûa” adında ayrı bir liste açılır; tamamlananlar tiklenir.</li><li>Eşleme Mecmûa açıkken yapılır. Google izni bir saat geçerlidir; süresi dolunca hesap menüsünden “Şimdi eşitle”ye basman yeter.</li></ul>
   <div class="row end"><button type="button" class="btn quiet" data-x>Vazgeç</button><button type="button" class="btn main" data-act="gsbag">Google'a bağlan</button></div>`;
  return `<p class="dlg-n" style="background:none;padding:0">${A.son?`Son eşitleme: ${esc(fmtS(A.son.slice(0,10)))} ${esc(A.son.slice(11,16))} · ${Object.keys(A.esler||{}).length} görev Google'da.`:"Henüz eşitlenmedi."}${gsHata?` <span class="kz-uy">${esc(gsHata)}</span>`:""}</p>
   ${sec}<div class="row"><button type="button" class="btn main" data-act="gsnow" ${gsCalis?"disabled":""}>${gsCalis?"Eşitleniyor…":"Şimdi eşitle"}</button><button type="button" class="btn sil" data-act="gskes">Bağlantıyı kes</button></div>
   <p class="muted" style="font-size:13px;margin:0">Bağlantıyı kesince Google'daki “Mecmûa” takvimi ve listesi silinmez; istersen Google'dan kendin silebilirsin.</p>
   <div class="row end"><button type="button" class="btn quiet" data-x>Kapat</button></div>`}
function gsAc(){closeAdd();if(GCID)gisLoad().catch(()=>{});const d=document.createElement("div");d.className="dlg";d.id="dlg";
  d.innerHTML=`<div class="dlg-c" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h2 id="dlg-t">Google eşlemesi</h2><div id="gs-p">${gsPanel()}</div></div>`;document.body.appendChild(d);
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))closeAdd()})}
document.addEventListener("change",e=>{if(e.target.name!=="gsh")return;const A=gsA();if(!A)return;if(A.hedef!==e.target.value){A.hedef=e.target.value;A.imza="";gsTok=null;save();gsCiz()}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="gsac"){gsAc()}
  else if(a==="gsbag"){const h=(document.querySelector('[name=gsh]:checked')||{}).value||"takvim";S.google={hedef:h,esler:{},takvimId:"",listeId:"",son:"",imza:""};save();gsTok=null;gsEsitle(true)}
  else if(a==="gsnow"){gsEsitle(true)}
  else if(a==="gskes"){if(!b.dataset.ok){b.dataset.ok="1";b.textContent="Kesmek için tekrar bas";return}S.google=null;gsTok=null;gsHata="";save();gsCiz();toast("Google bağlantısı kesildi")}});
