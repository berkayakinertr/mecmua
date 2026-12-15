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
        && (request.auth.token.email == "berkayakiner.tr@gmail.com"
            || exists(/databases/$(database)/documents/mecmua_izin/$(request.auth.token.email)));
    }
    match /mecmua_izin/{mail} {
      allow read: if request.auth != null
        && (request.auth.token.email == "berkayakiner.tr@gmail.com" || request.auth.token.email == mail);
      allow write: if request.auth != null && request.auth.token.email == "berkayakiner.tr@gmail.com";
    }
```

Herkes yalnız kendi `mecmua/{uid}` belgesini okuyup yazabilir. Davet listesini (`mecmua_izin`) yalnız site sahibi değiştirebilir.

## Veri
- `mecmua_izin/{eposta}`: davetli kişiler (Kişiler sayfasından eklenir).
- `mecmua/{uid}` belgesi (her kişinin kendi alanı): `{veri: JSON, updated: zaman}` — hedefler, işler, görevler.
- Arapça işi, Silsiletü'l-Lisan'daki Takvim'i (`users/{uid}` → `arapca-planim`) yalnızca okur.

Hazırlayan: Berkay Akıner, Medeniyet Üniversitesi, 2026
