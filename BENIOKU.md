# Mecmûa

Berkay Akıner'in kişisel planlama ve arşiv sitesi: hedefler, işler, görevler, takvim, haftalık bakış ve arşiv.
Silsiletü'l-Lisan'dan ayrı bir sitedir; aynı Firebase hesabını (arabi-bebe3) kullanır.

## Yapı
- `src/` kaynak dosyalar (shell.html, app.css, app.js, palette.css, firebase-config.js, icon.svg)
- `python3 build.py` → `site/` (Netlify bu klasörü yayınlar)

## Kurulum (bir kez)
1. **Netlify:** Add new site → Import an existing project → GitHub → `mecmua`.
   Site adı: `mecmuam`. Build command: boş. Publish directory: `site`.
2. **Firebase → Authentication → Settings → Authorized domains:** `mecmuam.netlify.app` ekle.
3. **Firebase → Firestore → Rules:** `match /users/{uid} { ... }` bloğunun altına şunu ekle ve **Publish**:

```
    match /mecmua/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid
        && (request.auth.token.email == "SAHIP_EPOSTASI"
            || exists(/databases/$(database)/documents/mecmua_izin/$(request.auth.token.email)));
    }
    match /mecmua_izin/{mail} {
      allow read: if request.auth != null
        && (request.auth.token.email == "SAHIP_EPOSTASI" || request.auth.token.email == mail);
      allow write: if request.auth != null && request.auth.token.email == "SAHIP_EPOSTASI";
    }
```

`SAHIP_EPOSTASI` yerine site sahibinin e-postasını yaz; adresi bu dosyaya ya da koda yazma (`src/app.js` yalnız SHA-256 özetini tutar).

Herkes yalnız kendi `mecmua/{uid}` belgesini okuyup yazabilir. Davet listesini (`mecmua_izin`) yalnız site sahibi değiştirebilir.

## Google Drive (PDF deposu)
1. console.cloud.google.com → üstte proje olarak **arabi-bebe3**'ü seç.
2. **APIs & Services → Library** → "Google Drive API" → **Enable**.
3. **APIs & Services → OAuth consent screen** → External → uygulama adı "Mecmûa", destek e-postası → kaydet → **Publish app** (yalnız `drive.file` kullanıldığı için doğrulama gerekmez).
4. **Credentials → Create credentials → OAuth client ID** → Web application → *Authorized JavaScript origins*: `https://mecmuam.netlify.app` → Create.
5. Çıkan **Client ID**'yi `src/google-config.js` dosyasına yaz, `python3 build.py`.

## Veri
- `mecmua_izin/{eposta}`: davetli kişiler (Kişiler sayfasından eklenir).
- `mecmua/{uid}` belgesi (her kişinin kendi alanı): `{veri: JSON, updated: zaman}` — hedefler, işler, görevler.
- Arapça işi, Silsiletü'l-Lisan'daki Takvim'i (`users/{uid}` → `arapca-planim`) yalnızca okur.

Hazırlayan: Berkay Akıner, Medeniyet Üniversitesi, 2026
