// ===== Hesap silme + service worker kaydı (Google Play hazırlığı) =====
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(()=>{})});
let hsSiliniyor=false;
function hsAc(){closeAdd();const own=user&&isOwner(user);const d=document.createElement("div");d.className="dlg";d.id="dlg";
  d.innerHTML=`<form class="dlg-c hs" id="f-hsil" role="dialog" aria-modal="true" aria-labelledby="dlg-t" autocomplete="off"><h2 id="dlg-t">Hesabımı sil</h2>
  ${own?`<p class="dlg-n">Bu hesap Mecmûa'nın sahip hesabı; davetli kişileri yönetir. Sahip hesabı uygulamanın içinden silinemez.</p><div class="row end"><button type="button" class="btn quiet" data-x>Kapat</button></div>`:`
  <div class="hs-l"><p><b>Silinecekler</b></p><ul><li>Mecmûa'daki bütün verin: hedefler, işler, görevler, çalışma kayıtları, notlar, kitaplık ve belge kayıtları, güfteler, ayarlar.</li><li>Aynı hesapla kullandığın Silsiletü'l-Lisan verin.</li><li>Giriş hesabın (e-posta ve şifre).</li><li>Bu cihazdaki kopyalar ve PDF önbelleği.</li></ul>
   <p><b>Silinmeyenler</b> (bunlar kendi Google hesabında durur; istersen Google'dan silebilirsin)</p><ul><li>Google Drive'ındaki “Mecmûa” klasörü ve PDF'lerin.</li><li>Google Takvim'deki “Mecmûa” takvimi ve Google Görevler'deki “Mecmûa” listesi.</li></ul></div>
  <p class="kz-uy">Bu işlem geri alınamaz.</p>
  ${hasPass()?`<label class="f">Şifren<input type="password" name="p" autocomplete="current-password" required><small class="muted">Kimliğini doğrulamak için.</small></label>`:""}
  <label class="f"><span>Onaylamak için <b>SİL</b> yaz</span><input name="onay" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
  <p class="kz-uy" id="hs-h" role="alert" hidden></p>
  <div class="row end"><button type="button" class="btn quiet" data-x>Vazgeç</button><button class="btn sil dolu" id="hs-ok" disabled>Hesabımı kalıcı olarak sil</button></div>`}</form>`;
  document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))closeAdd()});
  const f=d.querySelector("form");f.addEventListener("input",()=>{const b=$("hs-ok");if(b)b.disabled=trKat(f.onay.value).trim()!=="sil"});
  const i=f.querySelector("input");if(i)i.focus()}
function hsHata(m){const e=$("hs-h");if(e){e.textContent=m;e.hidden=false}const b=$("hs-ok");if(b){b.disabled=false;b.textContent="Hesabımı kalıcı olarak sil"}}
async function hsSil(f){if(hsSiliniyor)return;const u=auth&&auth.currentUser;if(!u||!db){hsHata("Hesap silmek için internete bağlı ve giriş yapmış olmalısın.");return}
  const b=$("hs-ok");b.disabled=true;b.textContent="Siliniyor…";hsSiliniyor=true;
  try{if(hasPass()){const c=firebase.auth.EmailAuthProvider.credential(u.email,f.p.value);await u.reauthenticateWithCredential(c)}}
  catch(x){hsSiliniyor=false;const k=x&&x.code;hsHata(k==="auth/wrong-password"||k==="auth/invalid-credential"||k==="auth/invalid-login-credentials"?"Şifre hatalı.":k==="auth/too-many-requests"?"Çok fazla deneme yapıldı. Biraz sonra tekrar dene.":"Kimlik doğrulanamadı. Bağlantını kontrol edip tekrar dene.");return}
  try{clearTimeout(pushT);clearTimeout(gsZam);
    await db.collection("mecmua").doc(u.uid).delete();
    try{await db.collection("users").doc(u.uid).delete()}catch(x){}
    await u.delete()}
  catch(x){hsSiliniyor=false;const k=x&&x.code;hsHata(k==="auth/requires-recent-login"?"Güvenlik için çıkış yapıp yeniden giriş yaptıktan sonra tekrar dene.":k==="permission-denied"?"Veriler silinemedi (izin hatası). Hesabın silinmedi; e-postayla silme talebi gönderebilirsin.":"Silme tamamlanamadı. Hesabın silinmedi; bağlantını kontrol edip tekrar dene.");return}
  try{localStorage.clear()}catch(x){}try{indexedDB.deleteDatabase("mecmua-pdf")}catch(x){}try{caches.keys().then(L=>L.forEach(k=>caches.delete(k)))}catch(x){}
  closeAdd();document.body.innerHTML=`<main class="hs-son"><h1>Hesabın silindi</h1><p>Mecmûa'daki verilerin ve giriş hesabın silindi. Bu cihazdaki kopyalar da temizlendi.</p><p>Google Drive'ındaki “Mecmûa” klasörünü ya da Google Takvim/Görevler'deki “Mecmûa” takvimini ve listesini de kaldırmak istersen bunları Google hesabından silebilirsin.</p><a class="btn" href="/">Ana sayfa</a></main>`}
document.addEventListener("submit",e=>{if(e.target.id!=="f-hsil")return;e.preventDefault();e.stopImmediatePropagation();hsSil(e.target)},true);
