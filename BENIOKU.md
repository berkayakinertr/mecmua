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
3. **Firebase → Firestore → Rules:** mevcut kuralların içine, `match /users/{uid} { ... }` bloğunun altına şunu ekle ve **Publish**:

```
    match /mecmua/{uid} {
      allow read, write: if request.auth != null
        && request.auth.uid == uid
        && request.auth.token.email == "berkayakiner.tr@gmail.com";
    }
```

Bu kural Mecmûa verisini yalnızca sahibin hesabına açar. Silsiletü'l-Lisan'ın `users/{uid}` kuralına dokunulmaz.

## Veri
- `mecmua/{uid}` belgesi: `{veri: JSON, updated: zaman}` — hedefler, işler, görevler.
- Arapça işi, Silsiletü'l-Lisan'daki Takvim'i (`users/{uid}` → `arapca-planim`) yalnızca okur.

Hazırlayan: Berkay Akıner, Medeniyet Üniversitesi, 2026
