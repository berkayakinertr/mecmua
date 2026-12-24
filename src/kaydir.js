// ===== Planı kaydır + İşi sil =====
const gunFark=(a,b)=>Math.round((P(b)-P(a))/864e5);
// Bir işin kaydırılabilecek (bitmemiş, tarihli) görevleri; Arapça işinde Silsile planındaki bitmemiş öğeler de
function kzAday(w){const L=S.gorevler.filter(g=>g.is===w.id&&!g.done&&g.tarih).map(g=>({tip:"m",id:g.id,tarih:g.tarih,ad:g.ad}));
  if(w.id==="arapca"){const p=arapca();if(p)p.days.forEach(D=>D.items.forEach(i=>{if(!i.done&&i.id)L.push({tip:"a",id:i.id,tarih:D.date,ad:i.text||i.id})}))}
  return L.sort((a,b)=>a.tarih<b.tarih?-1:a.tarih>b.tarih?1:0)}
function kzSinav(w){if(w.id!=="arapca")return null;const p=arapca();const E=(p&&p.exams||[]).filter(e=>e.date>=today()).sort((a,b)=>a.date<b.date?-1:1);return E.find(e=>/kur bitirme/i.test(e.name||""))||E[0]||null}
function kzAc(id){const w=isBy(id);if(!w)return;const L=kzAday(w);if(!L.length){toast("Bu işte kaydırılacak bitmemiş görev yok.");return}closeAdd();
  const ilk=L[0].tarih;const d=document.createElement("div");d.className="dlg";d.id="dlg";
  d.innerHTML=`<form class="dlg-c" id="f-kaydir" data-is="${esc(w.id)}" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h2 id="dlg-t">Planı kaydır</h2>
   <p class="dlg-n" style="background:none;padding:0"><b>${esc(w.ad)}</b> işinin bitmemiş ${L.length} görevi birlikte kayar; aralarındaki gün aralıkları korunur. Tamamlanmış görevler yerinde kalır.</p>
   <fieldset class="kz-m"><legend class="sr">Nasıl kaydırılsın?</legend>
    <label><input type="radio" name="mod" value="tarih" checked><span>Yeni başlangıç tarihi</span></label>
    <label><input type="radio" name="mod" value="gun"><span>Gün sayısı</span></label></fieldset>
   <div class="row"><label class="f" data-kz="tarih">İlk görev şu güne gelsin<input type="date" name="tarih" value="${ilk}"></label>
    <label class="f" data-kz="gun" hidden>Kaç gün? <small class="muted">(geri için eksi yaz)</small><input type="number" name="gun" value="1" step="1"></label></div>
   <div class="kz-on" id="kz-on" role="status" aria-live="polite"></div>
   <div class="row end"><button type="button" class="btn quiet" data-x>Vazgeç</button><button class="btn main" id="kz-ok">Planı kaydır</button></div></form>`;
  document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))closeAdd()});
  const f=d.querySelector("form");f.addEventListener("input",()=>kzOnizle(f,w,L));f.addEventListener("change",()=>kzOnizle(f,w,L));kzOnizle(f,w,L);f.querySelector('[name=tarih]').focus()}
function kzN(f,L){const mod=f.querySelector('[name=mod]:checked').value;
  f.querySelector('[data-kz=tarih]').hidden=mod!=="tarih";f.querySelector('[data-kz=gun]').hidden=mod!=="gun";
  if(mod==="gun")return Math.trunc(+f.querySelector('[name=gun]').value||0);const t=f.querySelector('[name=tarih]').value;return t?gunFark(L[0].tarih,t):0}
function kzOnizle(f,w,L){const N=kzN(f,L);const o=$("kz-on"),b=$("kz-ok");b.disabled=!N;
  if(!N){o.innerHTML=`<p>Tarihler değişmeyecek.</p>`;return}
  const son=L[L.length-1];const yeni=x=>addD(x.tarih,N);const t=today();
  const gecmis=L.filter(x=>yeni(x)<t).length;const sv=kzSinav(w);const sn=sv?L.filter(x=>yeni(x)>=sv.date).length:0;
  o.innerHTML=`<p><b>${L.length} görev ${Math.abs(N)} gün ${N>0?"ileri":"geri"}</b> kayacak.</p>
   <p>İlk görev: ${esc(fmtS(L[0].tarih))} → <b>${esc(fmtS(yeni(L[0])))}</b>${L.length>1?` · Son görev: ${esc(fmtS(son.tarih))} → <b>${esc(fmtS(yeni(son)))}</b>`:""}</p>
   ${sn?`<p class="kz-uy">${sn} görev ${esc(sv.name||"sınav")} gününe (${esc(fmtS(sv.date))}) ya da sonrasına düşüyor. Sınav tarihi kaymaz.</p>`:""}
   ${gecmis?`<p class="kz-uy">${gecmis} görev bugünden önceki bir güne düşüyor; Bugün'de "Önceki günlerden kalanlar" altında görünür.</p>`:""}
   ${w.id==="arapca"&&L.some(x=>x.tip==="a")?`<p class="muted">Silsiletü'l-Lisan planındaki görevler de kayar.</p>`:""}`}
function kzUygula(w,L,N){const hedef={},eski={};L.forEach(x=>{hedef[x.id]=addD(x.tarih,N);eski[x.id]=x.tarih});
  const tasi=map=>{L.filter(x=>x.tip==="m").forEach(x=>{const g=gBy(x.id);if(g)g.tarih=map[x.id]});
    const A=L.filter(x=>x.tip==="a");if(A.length)arYaz(p=>{let deg=false;const dok=new Set();A.forEach(x=>{const f=arItem(p,x.id);if(!f||f.D.date===map[x.id])return;dok.add(f.D.date);dok.add(map[x.id]);f.D.items.splice(f.i,1);arGunu(p,map[x.id]).items.push(f.it);deg=true});if(!deg)return false;
    p.days=p.days.filter(D=>!(dok.has(D.date)&&!D.items.length&&!(D.title||"").trim()))})};
  tasi(hedef);save();closeAdd();render();
  toastIs(`${L.length} görev ${Math.abs(N)} gün ${N>0?"ileri":"geri"} kaydırıldı · ilk görev ${fmtS(hedef[L[0].id])}`,null,()=>tasi(eski))}

// İşi sil (Ayarlar çekmecesinde): onay + Geri al
function isSilKutu(w){if(w.id==="arapca")return `<div class="drw-sil"><p class="muted">Arapça işi Silsiletü'l-Lisan'a bağlı olduğu için silinemez. Durumunu “Bitti” yaparak arşive alabilirsin.</p></div>`;
  const n=S.gorevler.filter(g=>g.is===w.id).length;
  return `<div class="drw-sil"><button type="button" class="btn sil" data-act="issil">İşi sil</button>
   <div class="sil-onay" id="sil-onay" hidden><p><b>“${esc(w.ad)}” işi${n?` ve ${n} görevi`:""} silinecek.</b>${w.kalip==="okuma"?" Kitaplar ve PDF'ler silinmez; başka bir okuma işine geçer (yoksa yeni bir “Okuma” işi açılır).":""}${w.kalip==="program"&&w.id==="mesk"?" Güfteler silinmez.":""} Silindikten sonra kısa bir süre geri alabilirsin.</p>
    <div class="row"><button type="button" class="btn sil dolu" data-act="issilevet" data-id="${esc(w.id)}">Evet, sil</button><button type="button" class="btn quiet" data-act="issilvaz">Vazgeç</button></div></div></div>`}
function isSil(id){const w=isBy(id);if(!w||w.id==="arapca")return;const i=S.isler.indexOf(w);const G=S.gorevler.filter(g=>g.is===id);
  const KB=[...(S.kitaplar||[]),...(S.belgeler||[]),...(S.kategoriler||[])].filter(x=>x.is===id);
  S.isler.splice(i,1);S.gorevler=S.gorevler.filter(g=>g.is!==id);if(KB.length)okAta();if(ls.get(LK)===id)ls.del(LK);save();closeDrw();go("plan");
  toastIs(`“${w.ad}”${G.length?` ve ${G.length} görevi`:""} silindi`,null,()=>{if(!isBy(w.id))S.isler.splice(Math.min(i,S.isler.length),0,w);G.forEach(g=>{if(!gBy(g.id))S.gorevler.push(g)});KB.forEach(x=>x.is=w.id)})}
