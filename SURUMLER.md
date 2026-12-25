# Sürümler

## Sürüm 16 · 26 Aralık 2026 (Bugün: sıradaki iş önde)
- **Bugün** yeniden düzenlendi: günün sıradaki işi büyük başlıkla, adımları ve Başla / Bitti düğmeleriyle önde; kalan görevler, Arapça ve okuma tek sade listede. İlerleme ve günün sözü kenarda. Önceki günlerden bekleyenler, yarım kalanlar ve bugün bitenler kapalı satırlar hâlinde altta.
- Sıra: çalışılan görev, "Sıraya en öne al" denilen, devam eden, sonra işlerin sırası. Öne alma isteğe bağlı `one` alanında (o gün için) tutulur.
- **Görev ayrıntısı paneli**: göreve dokununca bilgisayarda sağdan, telefonda alttan açılır. Ad, gün, süre, iş, durum, not ve adımlar düzenlenir; değişiklik alandan çıkınca kaydedilir. Taşıma, silme ve tamamlama "Geri al" ile döner. İş sayfası, Bakış ve Takvim'in gün penceresinde de çalışır.
- 1200 px ve üstünde menü solda; Takvim ve okuyucuda dar. Telefonda alt menü aynı.
- Sayfa başlıklarındaki şerit kalktı, zemin tek parça.

## Sürüm 15.1 · 26 Aralık 2026 (gizlilik ve kayıt güvenliği)
- Sahibin planı, ödev listesi ve e-postası sayfanın kodundan çıkarıldı; eski aktarım işlevleri ve /inceleme sayfası kaldırıldı. Hesaptaki kayıtlar değişmez.
- İki cihaz ya da iki sekme açıkken kayıtlar birbirinin üzerine yazılmıyor, birleştiriliyor. Aynı not iki yerde değiştiyse iki metin de saklanıyor.
- Buluta gitmemiş kayıt varken çıkışta uyarı: yeniden dene, yedek indir ya da bu cihazda saklayıp çık. Bağlantı gelince kayıtlar kendiliğinden gönderiliyor.
- Hesap menüsünde "Yedek indir": bütün kayıtlar tek JSON dosyasında (PDF dosyaları hariç).
- "berkay" kısa adı, sahip hesabı o cihazda en az bir kez tam e-postayla açıldıktan sonra çalışıyor.

## Sürüm 15 · 24 Aralık 2026 (Hafta | Ay | Yıl)
- **Takvim**: tarih çubuğunun sağında Hafta · Ay · Yıl seçici. Hafta eskisi gibi. **Ay**: Pazartesi–Pazar ızgarası; her günde gün numarası, iş rengiyle en fazla 3 görev şeridi ve "+N". Bir güne dokununca o günün görevleri bir pencerede açılıyor (işaretleme, durum, alt çalışmalar orada; Arapça günleri de görünüyor) ve "+ Plan ekle" ile o güne görev eklenebiliyor. Telefonda şeritler ince renk çizgilerine dönüşüyor. **Yıl**: 12 küçük ay (masaüstünde 4, tablette 3, telefonda 2 sütun); günler planlanan görev sayısına göre kehribar tonlarıyla koyulaşıyor. Ayın adına dokununca o ayın görünümü açılıyor.
- **Haftalık bakış → Bakış** (menüde ve alt çubukta). Eski #hafta adresi çalışıyor, #bakis de eklendi. Hafta eskisi gibi. **Ay**: toplam süre, tamamlanan/planlanan görev, en aktif iş; ayın günleri için yoğunluk şeridi; iş iş ilerleme çubukları (tamamlanan/planlanan ve süre). **Yıl**: aynı özet kartları, 365 günlük ısı haritası (telefonda kendi içinde kayar ve bugüne konumlanır), aylara göre çubuk grafik (bir aya dokununca Bakış · Ay açılır), işlerin yıllık dağılımı.
- Takvim · Ay'da Arapça görev şeritleri sola, iş rengi çizgisinin yanına yaslanıyor.
- Bakış · Yıl ısı haritasında bir günün üzerine gelince (telefonda dokununca) haritanın altında o günün özeti çıkıyor: "24 Aralık · 3 görev · 1 sa 20 dk".
- Süre hesabı: odak modu oturumlarının dakikaları; oturumu olmayan tamamlanmış görevlerde planlanan süre.
- Açık ve koyu temada, 1440 ve 390 px genişlikte denendi; sayfa yatay kaymıyor. Isı rengi açık temada #a0620f, koyuda #e5b76a; hücre üstündeki rakamlar AA kontrastında.

## Sürüm 14.3 · 24 Aralık 2026 (ürün cilası)
- Alt bilgi: "Hazırlayan: Berkay Akıner, Medeniyet Üniversitesi, 2026" yerine "Berkay Akıner · 2026".
- Örnek metinler (placeholder) herkese uygun hâle getirildi: ilk iş ve yeni iş "Ör. Kitap okuma, Araştırma, Proje"; hedef "Ör. Bu dönem 10 kitap bitirmek"; görev ekle "Ör. 3. bölüm notlarını özetle"; alt çalışmalar "Bölümü oku / Önemli yerleri not al"; Hızlı ekle "Ör. Haftalık okuma planını gözden geçir"; Kişiler "Ör. Deniz", "ad@ornek.com"; arama "Görev, iş, kitap ya da not ara" ve "hikaye → hikâye" ipucu; kategori örnekleri "Ör. Makale, ders notu, kitap" / "Ör. Roman, Tarih, Felsefe".

## Sürüm 14.2 · 24 Aralık 2026 (tema tercihi)
- Hesap menüsünde **Tema: Otomatik · Açık · Koyu**. Varsayılan Otomatik (cihazın ayarını izler). Seçim bu cihazda hatırlanır; telefon koyu modda olsa da Mecmûa'da "Açık" seçilebilir. Sayfa açılırken tercih en başta uygulanıyor (yanlış renkte kısa bir parlama olmuyor); tarayıcı çubuğu rengi de seçime uyuyor. Gizlilik, Hesap silme ve Bağlantı yok sayfaları da aynı tercihe uyuyor.

## Sürüm 14.1 · 24 Aralık 2026 (küçük düzeltmeler)
- Odak düğmesi (▶) daha belirgin: masaüstünde 36 px, telefonda 40 px, ince çerçeve, ikon 18 px, renk --p-muted; üzerine gelince mürekkep lacivert.
- Arapça ve karışık yönlü başlıklar doğru diziliyor: görev, iş, kitap, belge, arama ve "Devam et" başlıklarının yönü ilk harflerine göre belirleniyor (unicode-bidi: plaintext; dir="auto" ile aynı etki). Arşiv'deki "3 التدريبات العامة ۲" gibi satırlardaki kayma giderildi.
- Haftalık bakış › Aksayanlar: Bugün sayfasındaki gibi kapalı gelen sakin şerit ("Bu hafta geride kalan N görev var · İncele"). "Bugüne al" hap yerine sade metin düğmesi (her yerde).

## Sürüm 14 · 24 Aralık 2026 (sıcak defter, kitaplık işlerde, içe aktarma, Google eşlemesi, Play hazırlığı)
- **İlk giriş rehberi.** Hiç işi olmayan hesapta Bugün sayfasında iki adımlı kart: "1 İş aç · 2 Görev ekle". İlk adımda işin adı ve türü (Program, Okuma, Ödev ve teslim, Liste ve tekrar, Serbest) seçilip "İlk işimi aç" ile iş açılıyor, Hızlı ekle o iş seçili olarak kendiliğinden açılıyor. İkinci adımda "İlk görevimi ekle" ve "İşin sayfasını aç". İlk görev eklenince kart kayboluyor. Rehber açıkken boş "görev yok" kartı gösterilmiyor. Sahibin hesabında (işleri olduğu için) görünmüyor.
- **"Genel" iş düzeltmesi.** Hiç iş yokken Ekle'ye basılırsa İş seçiminde "Genel (kendiliğinden açılır)" ve kısa bir açıklama çıkıyor; görev "Genel" işine (gri, Serbest kalıbı) ekleniyor. İşi bulunmayan eski görevler de açılışta bir kez "Genel"e bağlanıyor ve kaydediliyor; Bugün'deki "Diğer / Bu iş bulunamadı" sorunu kalktı. Arşivdeki "Genel" işi gerekirse yeniden etkinleşiyor.
- **Planı kaydır.** İş sayfasının başında "Planı kaydır" düğmesi (bitmemiş görevi olan işlerde). İki yol: ilk görevin geleceği yeni başlangıç tarihi ya da gün sayısı (geri için eksi). Bitmemiş bütün görevler aynı gün kadar kayar, aralarındaki aralıklar korunur; tamamlananlar yerinde kalır. Önizleme: görev sayısı, ilk ve son görevin eski/yeni tarihi; geçmiş güne düşen görev uyarısı. Arapça işinde Silsiletü'l-Lisan planındaki bitmemiş görevler de kayar; kur bitirme sınavının gününe ya da sonrasına düşen görev varsa uyarı çıkar (sınav tarihi kaymaz); kaydırmanın boşalttığı başlıksız günler temizlenir. Kaydırmadan sonra bildirimde "Geri al".
- **İşi sil.** Ayarlar çekmecesinin en altında "İşi sil". Basınca çekmecenin içinde onay kutusu: "“…” işi ve N görevi silinecek" (okuma işinde kitap ve PDF'lerin kaldığı, Meşk'te güftelerin silinmediği yazıyor). Silinince Plan'a dönülür, bildirimde "Geri al" ile iş ve görevleri yerine gelir. Arapça işi silinemez; yerine "Bitti" yapıp arşive alma açıklaması var.
- **Sıcak defter görünümü.** Renk paleti soğuk gri ve elektrik laciverdinden sıcak kâğıt (#f7f4ee) ve ağırbaşlı mürekkep laciverdine (#23345c) geçti; gece modu sıcak antrasit (#141210) ve yumuşak gece mürekkebi (#9fb2e6). Durum renkleri de bu tonlara uyarlandı. Küçük yazılarda AA kontrastı için --p-faint gündüz #6b645a, gece #958c80 (önerilen #847d73 ve #787066 AA'nın altında kalıyordu). İş renkleri daha ağırbaşlı tonlara çekildi.
- Görev gruplarında arka planlı başlık kutuları kalktı; ince yatay çizgiler ve daha ferah satır boşluğu. Görevin altındaki Güfte, Kayıt, Nota, Classroom'da aç bağlantıları hap yerine "Güfte · Kayıt · Nota ↗" biçiminde ince metin bağlantıları.
- Bugün: "Geciken görevler" kartı yerine kapalı gelen sakin şerit ("Önceki günlerden N görev bekliyor · İncele"); özet satırında "geciken" yerine "bekleyen". Karşılama kartında güne göre değişen günün sözü (8 söz: Alak 1, Zümer 9, Tâhâ 114 meâlleri; Yunus Emre'den iki söz; Mesnevî'nin ilk beytinin tercümesi; Şeyh Gâlib; Ziya Paşa).
- Takvim: gün sütunlarında tek çizgi, bugün için yumuşak zemin, görevlerde kutu yerine ince renk çizgisi; boş durumlarda kesikli çerçeve yerine yumuşak zemin. Okuma planı aşama kartları sıcak palete uyarlandı.
- Odak modunun ▶ düğmesi masaüstünde de her zaman görünüyor (soluk), üzerine gelince belirginleşiyor.
- Düzeltme: Bugün'deki Okuma kartında kitap adlarının altı çizili görünüyordu (Sürüm 12'den kalma); giderildi.
- **Okumalarım okuma işlerinin içine taşındı.** Üst menüden ve telefondaki alt çubuktan "Okumalarım" kalktı (alt çubukta yerine "Hafta" geldi). Okuma türündeki her işin sayfasında, görevlerin üstünde aynı kitaplık arayüzü açılıyor: şimdi okunan, okuma planı (aşamalar/kategoriler), belgeler, PDF yükleme, kategoriler. Her okuma işinin kendi kitapları, belgeleri ve kategorileri var (kayıtlara isteğe bağlı "is" alanı eklendi). Mevcut 125 kitap, bütün belgeler ve kategoriler "Okuma" işine bağlandı; hiçbir kayıt silinmedi. İlk taşımadan önce bu cihazda yedek alınıyor (mecmua-yedek-okuma). İşi bulunmayan kitaplık kaydı açılışta bir okuma işine bağlanıyor; hiç okuma işi yoksa "Okuma" işi açılıyor.
- Eski #okuma adresi okuma işine yönleniyor. Okuyucudaki dönüş düğmesi belgenin işine gidiyor ("‹ Okuma"). Bugün'deki Okuma kartı, Ctrl+K aramasındaki kitap sonuçları ve "Devam et" şeridindeki kitaplar ilgili okuma işinin sayfasına, kitap süzülmüş olarak gidiyor; PDF ve notlar okuyucuda açılmaya devam ediyor.
- Bir okuma işi silinirse kitapları ve PDF'leri silinmiyor, başka bir okuma işine geçiyor; "Geri al" ile eski işine dönüyor.
- Arama: kesme işaretleri yok sayılıyor ("islamin dirilisi" → İslam'ın Dirilişi).
- **İçe aktarma.** Hesap menüsünde "İçe aktar": Excel (.xlsx/.xls/.ods), CSV (Notion'un dışa aktarımı dahil; virgül, noktalı virgül ve sekme ayraçları) ve Google Takvim (.ics; tüm gün ve saatli etkinlikler, süre hesabı). Sütunlar başlıklarına göre kendiliğinden eşleniyor (Görev adı, Tarih, Süre, İş, Not, Tamamlandı), değiştirilebiliyor. Hedef: tek bir iş (var olan ya da yeni) veya İş sütununa göre (eşleşmeyen adlar için yeni iş). Tarih biçimleri: 2026-12-28, 28.12.2026, 28/12/2026, "28 Aralık 2026", "December 28, 2026" (Notion aralıklarında başlangıç), Excel tarihleri. Süre: "90", "1 sa 30 dk", "1:30", "45 min". Tarihi okunamayan satırlar atlanıyor ya da bugüne konuyor. Önizlemede ilk 6 görev ve sayılar; aynı işte aynı ad ve tarihli görev tekrar aktarılmıyor. Aktarmadan sonra bildirimde "Geri al". Excel okuyucusu (SheetJS 0.18.5, Apache-2.0) sitenin içinde (vendor/), yalnız Excel dosyası seçilince yükleniyor.
- **Google Takvim / Görevler eşlemesi.** Hesap menüsünde "Google'a bağla": Google Takvim, Google Görevler ya da ikisi. Tek yönlü (Mecmûa → Google). Takvimde ayrı "Mecmûa" takvimi (calendar.app.created izni yalnız bu takvime erişir), görevler tüm gün etkinliği, tamamlananların başında ✓; Görevler'de ayrı "Mecmûa" listesi, tamamlananlar tikli. Plandaki tarihli bütün görevler (sahipte Silsile'deki Arapça görevleri de) eşleniyor; ekleme, tarih/ad değişikliği, tamamlama ve silme Google'a yansıyor. İzin geçerliyken her değişiklikten 3 sn sonra kendiliğinden; izin dolunca menüde "bekleyen değişiklik var · Şimdi eşitle". Bağlantı kesilebiliyor (Google'daki takvim ve liste silinmez).
- Hesap menüsü ve uzun pencereler küçük ekranda kendi içinde kayıyor.
- **Google Play hazırlığı.** manifest.webmanifest (ad, başlangıç adresi /#bugun, tek başına pencere, sıcak kâğıt rengi), ikonlar (192, 512, maskable 512, Apple 180; lacivert zemin üzerinde Newsreader "M"), service worker (sayfalar her zaman ağdan; ağ yoksa "Bağlantı yok" sayfası; Firebase ve Google istekleri önbelleğe alınmıyor), offline.html, gizlilik politikası (/gizlilik/), hesap silme sayfası (/hesap-sil/), .well-known/assetlinks.json iskeleti (paket adı app.netlify.mecmuam; SHA-256 parmak izi imza anahtarı oluşturulunca yazılacak), _headers (sw.js önbelleksiz, doğru içerik türleri).
- **Hesabımı sil (uygulama içi).** Hesap menüsünün altında. Silinecekler ve silinmeyenler (Drive klasörü, Google Takvim/Görevler) açıkça yazıyor; şifreyle kimlik doğrulama ve "SİL" onayı. Sırayla Mecmûa verisi, aynı hesabın Silsiletü'l-Lisan verisi ve giriş hesabı siliniyor, cihazdaki kopyalar temizleniyor. Veriler silinemezse giriş hesabı da silinmiyor. Sahip hesabı uygulamadan silinemiyor. Alt bilgide ve hesap menüsünde Gizlilik ve Hesap silme bağlantıları.

## Sürüm 13 · 24 Aralık 2026 (odak modu, akıllı arama, devam et)
- **Çalışma zamanlayıcısı ve odak modu.** Bugün ve İş sayfalarında bitmemiş her görevin satırında "Çalışmaya başla" (▶) düğmesi var; masaüstünde satırın üzerine gelince, telefonda her zaman görünür (40 px).
- Odak katmanı tam ekran açılıyor: iş rengi ve adı, görev başlığı (Newsreader), plan ve bugüne kadar çalışılan süre; 25 / 45 / 60 dk ya da kronometre; dairesel sayaç; Başlat/Duraklat, Sıfırla, Bitir ve kaydet; görevin alt çalışmaları işaretlenebilir. Esc ya da "Küçült" ile kapanınca sayaç sürüyor, üst menüde ⏱ hapı çıkıyor; hapa basınca odak moduna dönülüyor. Satırdaki düğme de canlı süreyi gösteriyor.
- Süre dolunca kısa bir ses ve titreşim; sayaç 00:00'da duruyor. Sayaç bu cihazda saklanıyor, sayfa yenilense de kaldığı yerden sürüyor.
- "Bitir ve kaydet": çalışılan dakika görevin oturumlar[] listesine ({bas, bit, dk, mod}) yazılıyor; "Kaydet ve görevi tamamla" görevi bitirip Arşiv'e gönderiyor, "Kaydet, görev sürsün" görevi "Devam ediyor" yapıyor. 1 dakikanın altındaki çalışma kaydedilmiyor. Görev satırında süre "çalışılan/planlanan dk" olarak görünüyor.
- **Akıllı arama (Ctrl+K / Cmd+K).** Üst menüde büyüteç düğmesi (telefonda 40 px) ya da kısayolla açılıyor. Her tuşta yerelde arıyor: görevler (arşivdekiler dahil; durum rozeti, iş ve tarih), işler, hedefler, kitaplar (ad, yazar), PDF belgeler, okuma notları ve işaretler (metin ve not), güfteler (Meşk eserleri). Sonuçlar kategori başlıklarıyla gruplu, her grupta en çok 7 sonuç.
- Türkçe duyarlı: tr küçük harf ve şapka/aksan katlama ("kamus" → Kâmus, "musiki" → Mûsikî, "İSLAM" → İslâm). Birden çok kelime yazılırsa hepsi aranıyor; başlıkta baştan geçenler en üstte.
- ↑/↓ ile gezilip Enter ile açılıyor: görev o işin sayfasında vurgulanır (bitmişse Arşiv'de aranır), kitap Okumalarım'da süzülür, belge okuyucuda, not o işaretin yerinde, güfte Meşk sayfasında panelde açılır. Esc kapatır. Telefonda tam ekran.
- **Kaldığın yerden devam et.** Bugün sayfasında karşılama satırının altında tek satırlık şerit: yarıda kalan kitap (okunuyor; "s. 48/176"), açılmış ve bitmemiş PDF ("s. 12/40") ya da "Devam ediyor" durumundaki görev ("2/3"). En son dokunulan öne çıkıyor; diğerleri "N öğe daha yarıda" altında. Tıklayınca okuyucuya, kitaba ya da göreve gidiyor. Yarıda kalan bir şey yoksa şerit hiç görünmüyor. Son etkileşim için kitap, belge ve görevlere isteğe bağlı "son" zaman damgası eklendi.
- **Kısa çalışma günlüğü.** Görev tamamlanınca (kutu, durum seçici, son alt çalışma) ve odak modunda kaydedince çıkan bildirimde "Geri al" ve "Kısa not düş" düğmeleri var. Not tek satırlık kutuya yazılıyor ve görevin isteğe bağlı gunluk[] dizisine {tarih, metin} olarak ekleniyor. Arşiv'de görevin altında ikincil satır olarak görünüyor; Arşiv aramasında ve Ctrl+K aramasında bulunuyor. Bildirim 7 saniye kalıyor, üzerine gelince ya da not yazılırken kapanmıyor; Esc kapatıyor.

## Sürüm 12 · 18 Aralık 2026 (Arapça'yı buradan yönetme)
- Arapça görevleri artık Mecmûa'dan da işaretlenebiliyor (Bugün, Takvim, Arapça iş sayfası). İşaret Silsiletü'l-Lisan'daki planına da yazılıyor; ders görevlerinde bütün adımlar birlikte işaretleniyor.
- Takvim'de her görevin yanında ⇄ düğmesi: basınca tarih seçici açılıyor, seçilen güne taşınıyor. Kendi görevlerinde de, Arapça görevlerinde de çalışıyor.
- Takvim'de her günün başında "+ Plan ekle" düğmesi: o günün tarihiyle Hızlı ekle açılıyor. İş olarak Arapça seçilirse görev Silsile'deki Arapça planına ekleniyor.

## Sürüm 11 · 17 Aralık 2026 (şifre sıfırlama)
- Kişiler: her davetli kişinin yanına "Şifre sıfırlama bağlantısı gönder" düğmesi eklendi. Basınca o kişinin e-postasına Firebase'den şifre belirleme bağlantısı gidiyor; düğme "Gönderildi" oluyor.
- Hesap bulunamazsa ya da çok fazla deneme yapıldıysa ne yapılacağı ayrıca yazıyor.
- Telefonda kişi satırı alt satıra kayıyor; e-posta ve düğmeler taşmıyor.

## Sürüm 10 · 17 Aralık 2026 (güfteler)
- Meşk görevlerinin bağlantılarına "Güfte" eklendi. Basınca sağdan bir panel açılıyor; güfte varsa okunur yazıyla gösteriliyor, yoksa yazma/yapıştırma kutusu çıkıyor. "Düzenle" ile değiştirilebiliyor.
- Güfte eser başına bir kez kaydediliyor: aynı eserin bütün görevlerinde (miyan, tamamlama günleri) aynı güfte açılıyor. Bir günde iki eser varsa iki ayrı Güfte düğmesi var.
- Meşk işinin sayfasında "Güfteler" kartı: 16 eserin listesi ve her birinin güftesi eklendi mi.

## Sürüm 9 · 17 Aralık 2026
- Meşk: Mefâtîhu'l-Hüdâ'nın notası değişti. 16 ve 18 Aralık görevlerindeki "Nota" bağlantısı yeni PDF'i (Google Drive) açıyor; makam/usûl bilgisi notaya göre "Rast tevşih / Düyek • Buhûrîzâde Abdülkerîm Efendi" oldu.

## Sürüm 8 · 16 Aralık 2026 (kategori kutucukları)
- Belgeler: makaleler kategorilere ayrılıyor. Her kategori renkli bir kutucuk: adı, baş harfi, belge sayısı, okunan sayısı ve ilerleme çubuğu. Kutucuğa basınca altında o kategorinin belgeleri açılıyor; tekrar basınca kapanıyor.
- "Yeni kategori" kutucuğundan ad ve renk seçilerek kategori ekleniyor. Açık kategorinin "Düzenle" düğmesinden ad ve renk değişiyor ya da kategori siliniyor (içindekiler Kategorisiz'e geçer, hiçbir belge silinmez).
- Bir kategori açıkken yüklenen PDF doğrudan o kategoriye giriyor. Belgenin ··· › Düzenle formunda kategori seçilebiliyor. "Bütün belgeler" listesinde her belgenin kategorisi renkli etiketle görünüyor.
- Kitaplar: Okuma planı Aşamalar ve Kategoriler olarak iki türlü kutucukla gösteriliyor. Aşamalar görünümünde 1–5. aşamalar kutucuk oldu. Kategoriler görünümünde kendi kategorilerini açıp her kitabın satırındaki seçiciden kategorisini değiştirebiliyorsun; Kitap ekle formunda da kategori var.
- Telefonda kutucuklar iki sütun (çok dar ekranda tek sütun).

## Sürüm 7 · 16 Aralık 2026 (telefonda belgeler)
- Düzeltme: Telefonda PDF okuyucu sayfayı sola sıkıştırıp boş bir panel gösteriyordu (Sürüm 5'teki geniş okuyucu kuralı telefon düzenini eziyordu). Geniş düzen artık yalnız 1000 px üstü ekranlarda.
- Drive'daki bir belge o cihazda ilk kez açılınca "Drive'dan getir" düğmesi çıkıyor; Google izin penceresi düğmeye basınca açılıyor (telefon tarayıcıları kendiliğinden açılan pencereyi engelliyordu). İndirilen PDF o cihazda saklanır.
- Belge kartında PDF'in yeri: Drive / Yalnız bu cihazda / Başka cihazda.
- Drive'a yüklenmemiş belgeler varsa o cihazda "Drive'a yükle" uyarısı ve toplu yükleme düğmesi.
- Yeni PDF seçilir seçilmez Drive izni isteniyor; izin istekleri tek pencerede birleşiyor.

## Sürüm 6 · 16 Aralık 2026 (Notion'dan taşıma)
- Meşk: Notion'daki Günlük Meşk Takvimi'nin 31 günü (16 Aralık – 15 Ocak) görev olarak eklendi. Her görevde makam/usûl, dinleme hedefi, notlar, Kayıt ve Nota bağlantıları var; A ve B günlerinde günlük çalışma adımları alt çalışma olarak işaretlenebiliyor (A: 6, B: 5 adım). Tekrar günleri 25 dk.
- Meşk ve Repertuvar Planı'nın metni (çalışma düzeni, Gemini planına yorumlar, B. Sıtkı Sezgin listesi, yol haritası) Meşk işinin Notlar alanına kondu.
- Classroom: Notion'daki 8 ödev son tarihleri ve Classroom bağlantılarıyla eklendi. Teslim edilen ve notlananlar (4) Arşiv'de; "3 التدريبات العامة ٢" teslim edilmedi olarak geciken görevlerde.
- "İçerik taşınacak" notları kaldırıldı. Okuma planı zaten Okumalarım'daydı; Kitap Notlarım tablosu boştu.
- Aktarım yalnız sahibin alanında, bir kez yapılır; aynı görev ikinci kez eklenmez.

## Sürüm 5 · 16 Aralık 2026 (Gemini incelemesi)
- Genişlik: Takvim en fazla 1440 px'e yayılıyor (7 sütun, 12 px aralık); PDF okuyucuda sayfa en fazla 780 px, notlar paneli 360 px. Diğer sayfalar 1180 px.
- Görev satırı: "Sil" satırın sağında, üzerine gelince beliren çöp kutusu (iki dokunuşla siler); "Bugüne al" durum seçicinin solunda; süre ve sayaç sabit yuvalarda, satırlar hizalı.
- Bugün: iş başlıkları açık bir zemin şeridiyle ayrıldı.
- Telefon: görev süresi başlığın altında; sağda yalnız durum seçici ve sayaç.
- Belgeler: kartın sağ üstünde "···" menüsü (Düzenle, Drive'a yükle, Sil); düzenleme formu kartın içinde açılıyor.
- Plan: hedefin üzerine gelince bağlı iş kartları vurgulanıyor.
- Haftalık bakış: her işe Pazartesi–Pazar gün noktaları (dolu: bitti, yarım: kısmen, halka: planlı, kesikli: kaçtı).
- Okuyucu: not kutusu odaklanınca büyüyor.

## Sürüm 4 · 16 Aralık 2026 (tasarım incelemesi)
- Renk tokenları: daha koyu ikincil metin, soluk meta rengi, kehribar "Devam ediyor" ve yeşil "Tamamlandı" rozetleri, yeni gece modu tonları.
- Tipografi: sayfa başlıkları Newsreader 36/28 px 500; kart başlıkları 20 px 600; görev satırları Manrope 14 px 500; meta en az 12 px.
- Kartlar 18 px köşe, 20/16 px iç boşluk. Birincil düğmeler 36 px, ikincil 34 px; "+ Ekle" hap biçiminde. Bütün durum seçicileri tek bileşen (28 px; mobilde 40 px).
- Bugün: üç sayı kutusu yerine tek satırlık özet hapı; görev satırında durum, süre ve alt çalışma sayacı sağda tek satırda.
- İş sayfası: Ayarlar formu sağdan açılan çekmeceye taşındı (başlıktaki dişli düğme); sağ sütunda haftalık özet ve Notlar.
- PDF okuyucu: tek satır araç çubuğu (geri, başlık, sayfa, kâğıt tonu, Notlar); seçimin üstünde koyu yüzen menü (4 renk, altını çiz, not); Gündüz / Sepya / Gece kâğıt tonu (gece modunda kendiliğinden Gece); not kartlarında üzerine gelince beliren çöp kutusu.
- Mobil (≤768 px): alt çubukta 4 sekme (Bugün, Plan, Takvim, Okumalarım); Haftalık bakış ve Arşiv profil menüsünde; onay kutuları ve durum seçicileri 40 px dokunma alanı.
- Plan: boş sayaçlar yerine "Henüz görev atanmadı"; iş kartında 4 px şerit ve başlıkta 8 px renk noktası.
- Belgeler: 64 px yüksekliğinde tek satır yükleme şeridi. Haftalık bakış: üç mini özet kartı (toplam süre, tamamlanan görev, en aktif iş).

## Sürüm 3 · 16 Aralık 2026
- **Görev durumu (Notion gibi):** Yapılacak / Devam ediyor / Tamamlandı. Alt çalışmalardan biri işaretlenince görev kendiliğinden "Devam ediyor" olur, hepsi bitince "Tamamlandı".
- Tamamlanan görev gün ve saatiyle **Arşiv**'e geçer; Arşiv tamamlanma gününe göre ("16 Aralık 2026, Çarşamba") gruplanır, oradan "Geri al" denebilir. Bugün sayfasında bugün tamamlananlar ayrı, kapalı bir bölümde durur.
- **Okumalarım** (menüde yeni): Notion'daki Yusuf Kaplan okuma planı (125 kitap, 5 aşama, 1. aşamanın tarihleri) aktarıldı. Şimdi okunan kitap, kaldığın sayfa ve ilerleme; aşama aşama liste, durum (Sırada / Okunuyor / Bitti), arama, kitap ekleme. Biten kitap bitiş tarihiyle Arşiv'e geçer. Bugün sayfasında okuma kartı.
- **Belgeler:** PDF yükleme (sürükle-bırak), tür, yazar, kitapla eşleme. PDF'ler yükleyen kişinin Google Drive'ındaki "Mecmûa" klasörüne gider (yalnız bu sitenin oluşturduğu dosyalara erişim: drive.file) ve cihazda da önbelleğe alınır; başka bir cihazda açılınca Drive'dan indirilir.
- **Okuyucu:** sayfa sayfa PDF; metni seçip dört renkle vurgulama, altını çizme, seçime ya da sayfaya not; notlar yan panelde, tıklayınca o yere gider; kaldığın sayfa hatırlanır; yakınlaştırma. Notlar ve çizimler hesaba kaydedilir; Arşiv'de aranabilir.
- Not: Notion'daki "Konüçyüs" yazımı "Konfüçyüs" olarak düzeltildi.

## Sürüm 2 · 16 Aralık 2026
- **Giriş yalnız e-posta ve şifreyle.** Google ile giriş yok.
- **Davetli kişiler:** site sahibi hesap menüsündeki *Kişiler* sayfasından ad, e-posta ve şifre girerek kişi ekler; hesap o şifreyle açılır. Başka yerde (ör. Silsiletü'l-Lisan) zaten hesabı olan bir e-posta eklenemez. Erişim tek dokunuşla kaldırılabilir.
- Her kişi kendi boş alanıyla başlar ve bütün özellikleri (hedef, iş, görev, takvim, arşiv) kendi için kullanır; kimse başkasının alanını göremez, sahibin alanı değişmez.
- Hesap menüsünde *Şifremi değiştir*.
- Görünüm: logo kaldırıldı; lacivert mürekkep renkleri, Newsreader ve Manrope yazı tipleri, sade başlıklar.

## Sürüm 1 · 15 Aralık 2026
- İlk iskelet. Ayrı site: mecmuam.netlify.app. Silsiletü'l-Lisan ile aynı hesap (kullanıcı adı "berkay" ya da e-posta, aynı şifre); site yalnızca sahibinin hesabıyla açılır.
- **Bugün:** bütün işlerin bugünkü görevleri iş iş; görevler açılır, alt çalışmalar tek tek işaretlenir; geciken görevler ve "Bugüne al".
- **Plan:** hedefler (ekle, tamamlandı) ve işler (aktif / beklemede / hepsi). Yeni iş açma: ad, kalıp, hedef, renk, bağlantı.
- **İş sayfası:** görevler gün gün; görev ekleme (süre, bağlantı, not, alt çalışmalar, her gün / her hafta tekrar); ayarlar (ad, durum, hedef, kalıp, renk); serbest notlar.
- **Takvim:** haftalık görünüm, gün gün "+" ile ekleme, işaretleme.
- **Haftalık bakış:** iş iş ilerleme, süre, aksayanlar.
- **Arşiv:** biten işler ve tamamlanan görevler; aylara göre, yıl süzgeci, arama.
- **Hızlı ekle:** her sayfada "Ekle" düğmesi.
- **Arapça:** dış site olarak Silsiletü'l-Lisan'a bağlı; oradaki Takvim'in günleri Bugün, Takvim ve Haftalık bakışta salt okunur görünüyor, tıklayınca Silsiletü'l-Lisan'da açılıyor.
- Meşk, Okuma ve Classroom işleri açıldı; Notion'daki içerikleri sonraki sürümlerde taşınacak.
