// ===== İçe aktarma: Excel (.xlsx), CSV (Notion dışa aktarımı dahil), Google Takvim (.ics) =====
// Aktarılan satırlar normal görev olur. İşlem tek bildirimle geri alınabilir.
let AKV=null; // {dosya, cols:[], rows:[[...]], es:{ad,tarih,sure,is,not,tamam}}
const AK_ALAN=[["ad","Görev adı"],["tarih","Tarih"],["sure","Süre (dk)"],["is","İş"],["not","Not"],["tamam","Tamamlandı mı"]];
const AK_ESL={ad:["gorev","gorev adi","ad","adi","isim","name","title","baslik","summary","eser","odev","task","konu","is adi"],
  tarih:["tarih","date","gun","son tarih","due","due date","teslim","teslim tarihi","baslangic","start","dtstart"],
  sure:["sure","sure (dk)","dk","dakika","duration","min","minutes"],
  is:["is","proje","project","ders","kategori","category","liste","list","blok"],
  not:["not","notlar","notes","aciklama","description","hedef","detay"],
  tamam:["tamam","tamamlandi","done","durum","status","bitti","completed","yapildi"]};
const AY_TR=["ocak","subat","mart","nisan","mayis","haziran","temmuz","agustos","eylul","ekim","kasim","aralik"],AY_EN=["january","february","march","april","may","june","july","august","september","october","november","december"];
const akIso=(y,m,d)=>{y=+y;m=+m;d=+d;if(y<100)y+=2000;if(!(y>1900&&m>=1&&m<=12&&d>=1&&d<=31))return "";return `${y}-${pad(m)}-${pad(d)}`};
function tarihOku(v){if(v==null||v==="")return "";if(v instanceof Date&&!isNaN(v))return akIso(v.getFullYear(),v.getMonth()+1,v.getDate());
  let s=String(v).trim().split(/\s*(?:→|->)\s*/)[0];let m;
  if(m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))return akIso(m[1],m[2],m[3]);
  if(m=s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})\b/))return akIso(m[3],m[2],m[1]);
  if(m=s.match(/^(\d{8})(?:T|$)/))return akIso(m[1].slice(0,4),m[1].slice(4,6),m[1].slice(6,8));
  const k=trKat(s);const ay=t=>{let i=AY_TR.findIndex(a=>t.startsWith(a.slice(0,3)));if(i<0)i=AY_EN.findIndex(a=>t.startsWith(a.slice(0,3)));return i+1};
  if(m=k.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})/)){const a=ay(m[2]);if(a)return akIso(m[3],a,m[1])}
  if(m=k.match(/^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})/)){const a=ay(m[1]);if(a)return akIso(m[3],a,m[2])}
  if(m=s.match(/^(\d{5})(?:\.\d+)?$/)){const d=new Date(Date.UTC(1899,11,30)+(+m[1])*864e5);return akIso(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate())}
  return ""}
function sureOku(v){if(v==null||v==="")return 0;const s=trKat(v);let m;
  if(m=s.match(/^(\d{1,2}):(\d{2})$/))return (+m[1])*60+(+m[2]);
  let t=0;if(m=s.match(/(\d+(?:[.,]\d+)?)\s*(sa|saat|h|hour)/))t+=Math.round(parseFloat(m[1].replace(",","."))*60);if(m=s.match(/(\d+)\s*(dk|dakika|m|min)/))t+=+m[1];
  if(!t&&(m=s.match(/^(\d+(?:[.,]\d+)?)$/)))t=Math.round(parseFloat(m[1].replace(",",".")));return Math.max(0,Math.min(t,1440))}
const tamamOku=v=>/^(evet|yes|true|1|x|✓|✔|tamam|tamamlandi|done|completed|bitti|yapildi|teslim edildi|notlandi|__yes__)$/.test(trKat(v).trim());
// --- Dosya okuyucular
function csvOku(txt){txt=txt.replace(/^\uFEFF/,"");const ilk=txt.split(/\r?\n/)[0]||"";const say=c=>{let n=0,q=false;for(const ch of ilk){if(ch==='"')q=!q;else if(ch===c&&!q)n++}return n};
  const ay=[",",";","\t"].sort((a,b)=>say(b)-say(a))[0];const R=[];let r=[],f="",q=false;
  for(let i=0;i<txt.length;i++){const c=txt[i];if(q){if(c==='"'){if(txt[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===ay){r.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&txt[i+1]==="\n")i++;r.push(f);f="";if(r.some(x=>x.trim()))R.push(r);r=[]}else f+=c}
  r.push(f);if(r.some(x=>x.trim()))R.push(r);return R}
function icsOku(txt){const L=txt.replace(/\r?\n[ \t]/g,"").split(/\r?\n/);const R=[["Başlık","Tarih","Süre (dk)","Açıklama","Durum"]];let e=null;
  const un=s=>s.replace(/\\n/gi,"\n").replace(/\\([,;\\])/g,"$1");
  const zaman=(k,v)=>{if(/VALUE=DATE(?!-TIME)/.test(k)||/^\d{8}$/.test(v))return {d:akIso(v.slice(0,4),v.slice(4,6),v.slice(6,8)),t:null};
    const m=v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)/);if(!m)return null;const D=m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]);
    return {d:akIso(D.getFullYear(),D.getMonth()+1,D.getDate()),t:D.getTime()}};
  for(const ln of L){if(/^BEGIN:(VEVENT|VTODO)/.test(ln)){e={};continue}if(/^END:(VEVENT|VTODO)/.test(ln)){if(e){const b=e.bas||e.due;let dk=0;if(b&&b.t&&e.bit&&e.bit.t)dk=Math.round((e.bit.t-b.t)/60000);
      else if(e.sure){const m=e.sure.match(/P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?/);if(m)dk=(+m[1]||0)*60+(+m[2]||0)}
      R.push([e.ad||"",b?b.d:"",dk||"",e.not||"",e.dur||""])}e=null;continue}
    if(!e)continue;const i=ln.indexOf(":");if(i<0)continue;const k=ln.slice(0,i).toUpperCase(),v=ln.slice(i+1);const ad=k.split(";")[0];
    if(ad==="SUMMARY")e.ad=un(v);else if(ad==="DESCRIPTION")e.not=un(v).slice(0,500);else if(ad==="DTSTART")e.bas=zaman(k,v);else if(ad==="DTEND")e.bit=zaman(k,v);else if(ad==="DUE")e.due=zaman(k,v);else if(ad==="DURATION")e.sure=v;else if(ad==="STATUS")e.dur=v}
  return R}
let xlP=null;const xlYukle=()=>xlP||(xlP=new Promise((ok,no)=>{if(window.XLSX)return ok();const s=document.createElement("script");s.src="vendor/xlsx.full.min.js";s.onload=ok;s.onerror=()=>{xlP=null;no(new Error("xlsx"))};document.head.appendChild(s)}));
async function dosyaOku(f){const ad=f.name.toLowerCase();
  if(/\.ics$/.test(ad))return icsOku(await f.text());
  if(/\.(xlsx|xls|ods)$/.test(ad)){await xlYukle();const wb=XLSX.read(await f.arrayBuffer(),{type:"array",cellDates:true});const sh=wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(sh,{header:1,raw:true,defval:""}).filter(r=>r.some(x=>String(x).trim()))}
  return csvOku(await f.text())}
function otoEsle(cols){const es={};const K=cols.map(c=>trKat(c).replace(/[^a-z0-9 ()]/g,"").trim());
  AK_ALAN.forEach(([a])=>{const i=K.findIndex((k,j)=>!Object.values(es).includes(j)&&AK_ESL[a].includes(k));if(i>-1)es[a]=i});
  AK_ALAN.forEach(([a])=>{if(es[a]!=null)return;const i=K.findIndex((k,j)=>!Object.values(es).includes(j)&&AK_ESL[a].some(x=>x.length>2&&k.startsWith(x)));if(i>-1)es[a]=i});
  if(es.ad==null){const i=K.findIndex((k,j)=>!Object.values(es).includes(j));if(i>-1)es.ad=i}return es}

// --- Pencere
function aktarAc(){closeAdd();AKV=null;const d=document.createElement("div");d.className="dlg";d.id="dlg";
  d.innerHTML=`<div class="dlg-c ak" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h2 id="dlg-t">İçe aktar</h2><div id="ak-i"></div></div>`;document.body.appendChild(d);
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))closeAdd()});akAdim1()}
function akAdim1(msg){$("ak-i").innerHTML=`<p class="dlg-n" style="background:none;padding:0">Başka bir yerde yaptığın planı görev olarak getir. Aktarılan görevler normal görev olur; sonradan değiştirip silebilirsin.</p>
  <label class="ak-drop"><input type="file" id="ak-f" accept=".csv,.tsv,.txt,.ics,.xlsx,.xls,.ods"><b>Dosya seç</b><span>Excel (.xlsx), CSV ya da Google Takvim (.ics)</span></label>
  ${msg?`<p class="kz-uy" role="alert">${esc(msg)}</p>`:""}
  <details class="ak-nas"><summary>Dosyayı nereden alırım?</summary><ul>
   <li><b>Notion:</b> tablonun sağ üstündeki ••• › Dışa aktar › Markdown ve CSV. İndirilen zip'in içindeki .csv dosyasını seç.</li>
   <li><b>Google Takvim:</b> Ayarlar › İçe ve dışa aktar › Dışa aktar. Zip'in içindeki takvimin .ics dosyasını seç.</li>
   <li><b>Excel ya da Google E-Tablolar:</b> İlk satır başlık olsun (ör. Görev, Tarih, Süre, İş). E-Tablolar'da Dosya › İndir › .xlsx ya da .csv.</li></ul></details>
  <div class="row end"><button type="button" class="btn quiet" data-x>Vazgeç</button></div>`;
  $("ak-f").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;$("ak-i").insertAdjacentHTML("beforeend",`<p class="muted" id="ak-y">${esc(f.name)} okunuyor…</p>`);
    try{const R=await dosyaOku(f);if(R.length<2){akAdim1("Dosyada başlık satırının altında satır bulunamadı.");return}
      const cols=R[0].map((c,i)=>String(c||"").trim()||`Sütun ${i+1}`);AKV={dosya:f.name,cols,rows:R.slice(1),es:otoEsle(cols),hedef:"tek",isSec:"",yeniAd:f.name.replace(/\.[^.]+$/,"").slice(0,40),tarihsiz:"atla"};
      const ak=S.isler.filter(w=>w.durum!=="bitti"&&w.id!=="arapca");AKV.isSec=ak.length?"":"yeni";akAdim2()}
    catch(x){akAdim1(/xlsx/.test(String(x&&x.message))?"Excel okuyucusu yüklenemedi; dosyayı CSV olarak kaydedip tekrar dene.":"Dosya okunamadı. CSV, .xlsx ya da .ics olduğundan emin ol.")}})}
function akSatirlar(){const {rows,es}=AKV;const g=(r,a)=>es[a]==null?"":r[es[a]];const t0=today();let atl=0,tsz=0;const L=[];
  rows.forEach(r=>{const ad=String(g(r,"ad")||"").trim();if(!ad){atl++;return}let tarih=tarihOku(g(r,"tarih"));if(!tarih){tsz++;if(AKV.tarihsiz==="atla"){atl++;return}tarih=t0}
    L.push({ad:ad.slice(0,200),tarih,min:sureOku(g(r,"sure")),is:String(g(r,"is")||"").trim(),not:String(g(r,"not")||"").trim().slice(0,1000),done:es.tamam!=null&&tamamOku(g(r,"tamam"))})});
  return {L,atl,tsz}}
function akAdim2(){const V=AKV;const {L,atl,tsz}=akSatirlar();const ak=S.isler.filter(w=>w.durum!=="bitti"&&w.id!=="arapca");
  const sec=(a)=>`<select data-ak-es="${a}"><option value="">${a==="ad"?"Seç":"Kullanma"}</option>${V.cols.map((c,i)=>`<option value="${i}" ${V.es[a]===i?"selected":""}>${esc(c)}</option>`).join("")}</select>`;
  $("ak-i").innerHTML=`<p class="ak-dos"><b>${esc(V.dosya)}</b> · ${V.rows.length} satır</p>
  <div class="ak-es">${AK_ALAN.map(([a,t])=>`<label class="f">${t}${sec(a)}</label>`).join("")}</div>
  <fieldset class="ak-h"><legend>Hangi işe eklensin?</legend>
   <label><input type="radio" name="akh" value="tek" ${V.hedef==="tek"?"checked":""}> <span>Hepsi tek bir işe</span></label>
   ${V.hedef==="tek"?`<div class="row ak-sub"><select id="ak-is">${ak.map(w=>`<option value="${esc(w.id)}" ${V.isSec===w.id?"selected":""}>${esc(w.ad)}</option>`).join("")}<option value="yeni" ${V.isSec==="yeni"||!ak.length?"selected":""}>Yeni iş aç…</option></select>${V.isSec==="yeni"||!ak.length?`<input id="ak-yeni" value="${esc(V.yeniAd)}" maxlength="60" aria-label="Yeni işin adı">`:""}</div>`:""}
   <label><input type="radio" name="akh" value="sutun" ${V.hedef==="sutun"?"checked":""} ${V.es.is==null?"disabled":""}> <span>İş sütununa göre${V.es.is==null?" (İş sütunu seçilmedi)":"; eşleşmeyen adlar için yeni iş açılır"}</span></label></fieldset>
  <label class="f ak-ts">Tarihi okunamayan satırlar<select id="ak-ts"><option value="atla" ${V.tarihsiz==="atla"?"selected":""}>Atla</option><option value="bugun" ${V.tarihsiz==="bugun"?"selected":""}>Bugüne koy</option></select></label>
  <div class="kz-on" role="status"><p><b>${L.length} görev</b> aktarılacak${atl?` · ${atl} satır atlanacak`:""}${tsz?` (${tsz} satırın tarihi okunamadı)`:""}.</p>
   ${L.length?`<ul class="ak-on">${L.slice(0,6).map(x=>`<li><span>${esc(x.ad)}</span><small>${esc(fmtS(x.tarih))}${x.min?` · ${x.min} dk`:""}${x.is&&V.hedef==="sutun"?` · ${esc(x.is)}`:""}${x.done?" · tamamlandı":""}</small></li>`).join("")}${L.length>6?`<li class="muted">… ve ${L.length-6} görev daha</li>`:""}</ul>`:""}</div>
  <div class="row end"><button type="button" class="btn quiet" data-x>Vazgeç</button><button type="button" class="btn quiet" data-ak="geri">Başka dosya</button><button type="button" class="btn main" data-ak="aktar" ${L.length&&V.es.ad!=null?"":"disabled"}>${L.length} görevi aktar</button></div>`}
document.addEventListener("change",e=>{if(!AKV||!e.target.closest("#ak-i"))return;const t=e.target;
  if(t.dataset.akEs){const v=t.value===""?null:+t.value;Object.keys(AKV.es).forEach(k=>{if(AKV.es[k]===v&&v!=null)delete AKV.es[k]});if(v==null)delete AKV.es[t.dataset.akEs];else AKV.es[t.dataset.akEs]=v;if(AKV.es.is==null&&AKV.hedef==="sutun")AKV.hedef="tek";akAdim2()}
  else if(t.name==="akh"){AKV.hedef=t.value;akAdim2()}else if(t.id==="ak-is"){AKV.isSec=t.value;akAdim2()}else if(t.id==="ak-ts"){AKV.tarihsiz=t.value;akAdim2()}});
document.addEventListener("input",e=>{if(AKV&&e.target.id==="ak-yeni")AKV.yeniAd=e.target.value});
document.addEventListener("click",e=>{const b=e.target.closest("[data-ak]");if(!b||!AKV)return;if(b.dataset.ak==="geri"){AKV=null;akAdim1();return}if(b.dataset.ak==="aktar")akUygula()});
function akUygula(){const V=AKV;const {L}=akSatirlar();if(!L.length)return;const yeniIs=[],yeniG=[];let ayni=0;
  const isAc=ad=>{const w={id:uid(),ad:ad.slice(0,60)||"Aktarılanlar",kalip:"serbest",durum:"aktif",renk:ILK_RENK[S.isler.length%ILK_RENK.length],hedef:"",url:"",not:`${V.dosya} dosyasından aktarıldı.`,acik:false,olusma:today()};S.isler.push(w);yeniIs.push(w);return w};
  let tek=null;if(V.hedef==="tek"){const sel=($("ak-is")||{}).value;tek=sel&&sel!=="yeni"?isBy(sel):isAc((($("ak-yeni")||{}).value||V.yeniAd).trim())}
  const adla={};
  L.forEach(x=>{let w=tek;if(!w){const k=trKat(x.is);w=adla[k]||S.isler.find(i=>trKat(i.ad)===k&&i.id!=="arapca");if(!w)w=isAc(x.is||"Aktarılanlar");adla[k]=w}
    if(S.gorevler.some(g=>g.is===w.id&&g.tarih===x.tarih&&trKat(g.ad)===trKat(x.ad))){ayni++;return}
    const g={id:uid(),is:w.id,ad:x.ad,tarih:x.tarih,min:x.min||0,h:"",lk:[],not:x.not,alt:[],done:x.done,durum:x.done?"bitti":"yapilacak",bitis:x.done?x.tarih+"T12:00":""};S.gorevler.push(g);yeniG.push(g)});
  save();closeAdd();AKV=null;const hedefIs=tek||(yeniIs.length===1?yeniIs[0]:null);go(hedefIs?"is-"+hedefIs.id:"plan");
  toastIs(`${yeniG.length} görev aktarıldı${yeniIs.length?` · ${yeniIs.length} yeni iş`:""}${ayni?` · ${ayni} tekrar eden atlandı`:""}`,null,()=>{const gi=new Set(yeniG.map(g=>g.id)),wi=new Set(yeniIs.map(w=>w.id));S.gorevler=S.gorevler.filter(g=>!gi.has(g.id));S.isler=S.isler.filter(w=>!wi.has(w.id))})}
