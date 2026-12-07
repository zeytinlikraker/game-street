# Game Street

Oyunlarımın ana sayfası: pixel art, gezilebilir bir mahalle. Dükkânlara tıklayınca ilgili oyunun sayfasına gidilir.
Referans oyunlar: Tea House, Aquarium, Kedi Tamagotchi (zeytinlikraker.github.io altında).

## Durum
- Aşama: Adım 6 tamam (HUD, alt bant, dükkân noktaları, ayar paneli, TR/EN, kayıt) + dekor apartman.
- Sıradaki adım: Adım 7 (ses: lofi, yağmur, efektler).

## Çalışma kuralları
- Adım adım ilerlenir; her adım sonunda bu dosyadaki "Durum" güncellenir.
- Gereksiz comment yazılmaz.
- Harici görsel/ses asset'i yok. Her şey kodla üretilir.
- Kullanıcıyla iletişim ve bu dosya Türkçe; oyun içi metinler ve kod tanımlayıcıları İngilizce.
- Oyunlardaki ortak mimari korunur: `art/`, `objects/`, `scenes/`, `data/`, `audio/`, `systems/`; saf mantık Phaser'dan bağımsız ve `node --test` ile test edilir.

## Onaylanan kararlar
- Site adı: "Game Street".
- Ekran 360x480 dikey, sanat pikseli 180x240 (`PX = 2`), web font yok (sistem monospace).
- Gezilebilir mahalle: yatay kayan sokak, sürükle / ok tuşları / A-D ile gezilir.
- Karakter: yeşil uzaylı. Kaldırımda yürür. Dükkâna tıklamak doğrudan oyunun sayfasına götürür (aynı sekme).
- Gerçek saate göre gündüz / şafak / akşam / gece.
- Lofi müzik: generatif, Web Audio. Müzik, yağmur ve efekt ses seviyeleri ayrı.
- TR / EN seçeneği; oyun metinleri `data/games.js` içinde yalnız i18n anahtarı. Eksik anahtar İngilizceye düşer.
- Dükkânlar: Çay Evi (Tea House), Aquarium, Kedi Evi (Kedi Tamagotchi), sonunda "Coming soon" arsası. Yeni oyun = `data/games.js` kaydı + `art/facades/` çizimi + iki dilde ad ve açıklama.
- Önizleme: sol Çay Evi, orta Aquarium (vitrinde akvaryum), sağda yarım Kedi Evi; alt bantta dükkân adı, "Tap to enter" ve dükkân noktaları; üstte müzik, saat, EN|TR ve ayar.

## Adımlar
1. İskelet + sokak sahnesi: gerçek saatli gökyüzü, uzak silüet, kaldırım ve yol, kaydırma. (tamam)
2. Yeşil uzaylı: çizim, yürüme animasyonu, tıklanan yere gitme, kamera takibi. (tamam)
3. Çay Evi cephesi. (tamam)
4. Aquarium cephesi (vitrinde canlı akvaryum). (tamam)
5. Kedi Evi, "Coming soon" arsası, `data/games.js`, dükkâna tıklayınca oyuna gitme. (tamam)
6. HUD ve alt bant, dükkân noktaları, ayar paneli, i18n (TR/EN), kayıt (`game_street_settings`). (tamam)
7. Ses: generatif lofi, yağmur, adım ve kapı efektleri.
8. Cozy detaylar: lambalar ve ışık yansımaları, yoldan geçenler, hava (yağmur), denge, README, GitHub Pages kontrolü.

## Teknoloji
- Phaser 3.60 (CDN), vanilla HTML/CSS/JS, ES modules, build adımı yok.
- Web Audio API, LocalStorage.
- Yerelde çalıştırma: proje klasöründe `npx serve` (veya `python -m http.server 8000`), testler `node --test`.

## Sahne notları
- Dünya genişliği `WORLD_WIDTH = 330` sanat pikseli (`systems/world.js`); sokak arsanın hemen ötesinde biter. Kamera ve uzaylı bunun ötesine geçemez.
- Katmanlar: gökyüzü (scrollFactor 0, depth 0), uzak silüet (0.5, depth 1), zemin (1, depth 2). Dükkânlar, uzaylı ve HUD bunların üstüne gelir.
- Zaman: `core/clock.js` saf fonksiyonlar (`skyAt`, `hourOf`, `mixColor`); sahne 30 sn'de bir `applyTime()` ile yeniden boyar.
- Zemin paleti `StreetScene.scenePalette`: gün, akşam ve gece paletleri arasında karanlık oranına göre karışır.
- Sokak düzeni (sanat pikseli): kaldırım 170-180, yol 180-214, alt bant 214-240.

## Uzaylı notları
- `art/alien.js` üç kare üretir (`alien-idle`, `alien-walk-a`, `alien-walk-b`, 16x22 sanat pikseli, sağa bakar; sola giderken `flipX`). Kareler BootScene'de oluşur.
- `objects/Alien.js`: hız 42 sanat pikseli/sn, yürüme döngüsü walkA-idle-walkB-idle (0.14 sn). Ayakları y 179'da (kaldırım).
- `systems/walk.js` saf: `clampTarget`, `stepToward`, `walkFrameIndex` (testli).
- Sahnede boş bir yere dokunmak (ya da tıklamak) uzaylıyı oraya yürütür ve kamera onu yumuşakça takip eder. Sürüklemek ya da ok tuşları takibi keser, sonraki dokunuşla geri gelir. Etkileşimli nesne (dükkân) üstündeki dokunuş yürümeyi tetiklemez (`hitTestPointer`).

## Cephe notları
- Her cephe `art/facades/<ad>.js` içinde `{ id, x, top, width, height, draw(painter, ctx, dark) }` nesnesidir; `x` dünya, `top` ekran sanat pikselidir. `art/facades/index.js` listeye ekler, sahne her `applyTime()` çağrısında hepsini yeniden boyar (`dark` 0 gündüz, 1 gece; renkler `mixColor` ile karışır).
- Cephe çiziminde önizlemedeki mutlak koordinatlar kullanılır; dosyanın başındaki `OX`/`OY` ile yerel koordinata çevrilir. Yükseklik en fazla 180 (kaldırımın alt kenarı), gece pencere ışığı kaldırıma düşer.
- `painter.rect(x, y, w, h, renk, alfa)` artık alfa alır.
- Canlı parçalar ayrı nesnedir: `objects/TeaHouseLife.js` (baca dumanı 3 puf, demlik buharı 2 şerit; depth 6). Dokular `art/effects.js` içinde (`puff`, `steam`).
- Çay Evi: x 2, top 60, 64x120; baca (49, 64), demlik (18, 125). Tabela metni "TEA HOUSE" sabit (marka).
- Cepheleri tarayıcısız görmek için `node-canvas` ile `draw` çağrılıp PNG'ye dökülebilir (`createPainter(ctx)`).

## Aquarium dükkânı notları
- Dükkân adı "Aquarium" (tabela "AQUARIUM"); dosya ve sınıf adları `petshop` / `PetShopLife` olarak kaldı. `art/facades/petshop.js`: x 64, top 60, 66x120. Akvaryum suyu (30x31, sol üst 72,110) cephe dokusunda statik; balıklar ve kabarcıklar `objects/PetShopLife.js` içinde canlı (depth 6).
- Balıklar `art/effects.js` içindeki `FISH_KINDS` ile üretilir (8x5, sağa bakar, sola giderken `flipX`); 4 balık, duvarlara çarpıp döner, hafif sinüs ile salınır. Mantık `systems/swim.js` (`stepSwim`, `bobOffset`; testli).
- 3 kabarcık tank içinde yükselip silinir. Gece balıklara hafif soğuk tint verilir.
- Çay Evi (2-66) ile Aquarium (64-130) çatıları birbirine değer; Kedi Evi x 136 civarında başlar.

## Oyunlar ve tıklama
- `data/games.js`: `{ id, facade, url }`. `facade` ilgili cephenin id'sidir (Aquarium'un cephesi `petshop`). Metinler (ad, açıklama) Adım 6'da i18n anahtarı olarak eklenecek.
- Oyun cephelerinin `hit: { x, y, w, h }` alanı vardır (cephe dokusuna göre sanat pikseli); sahne bunu dikdörtgen tıklama alanı yapar, imleç `pointer` olur.
- Dokunuş sürükleme değilse (`isTap`, eşik 4 piksel) `window.location.href = gameLink(game)` ile aynı sekmede açılır. `gameLink` dil verilirse `?lang=` ekler (Adım 6'da bağlanacak).
- Yeni oyun: `data/games.js` kaydı, `art/facades/<ad>.js` (`hit` dahil) ve `art/facades/index.js` listesine ekleme, iki dilde ad/açıklama.
- Kedi Evi: x 132, top 80, 52x100; penceresinde uyuyan kedi, yanında yükselen iki "z" (`objects/CatHouseLife.js`).
- Arsa: x 200, top 100, 64x80; iskele, "COMING SOON" tabelası, çit, konilerle; iskele başında yanıp sönen kırmızı lamba. Tıklanmaz.

## HUD, ayarlar ve dil (Adım 6)
- `core/Settings.js`: `game_street_settings` anahtarı; alanlar `lang` (null = tarayıcı dilinden), `music`, `rain`, `sfx` (0-1), `muted`, `time` (`auto|day|dusk|night`), `lastGame`. `sanitize` geçersiz değeri varsayılana çevirir, `set` yalnız değişince kaydeder ve dinleyicilere haber verir. `main.js` `preBoot` içinde oluşturulup `game.registry`'ye konur (`settings`, `overlay`, `settingsPanel`).
- `i18n/`: `t(key)`, `setLang`, `onLangChange`, `detectLang`. Eksik anahtar İngilizceye, o da yoksa anahtarın kendisine düşer. Dükkân metinleri `shop.<oyun id>.name|desc` (arsa için `shop.lot.*`). Yeni oyun eklerken `en.js` ve `tr.js` aynı anahtarlarla güncellenir (test kontrol eder).
- Oyuna giderken `gameLink(game, lang)` `?lang=tr|en` ekler; oyunlar iki dilli olunca bu parametreyi okuyabilir.
- `objects/Hud.js` (Phaser, sabit, depth 100): üstte müzik (`muted` aç/kapa), saat, EN|TR, ayar dişlisi; altta bant (y 428-480): dükkân noktaları, ad, "▶ ENTER/GİR" etiketi (yalnız oyun dükkânlarında) ve açıklama. Banda dokunmak odaktaki oyuna götürür; bir noktaya dokunmak uzaylıyı o dükkâna yürütür. HUD alanlarına dokunmak uzaylıyı yürütmez.
- Odak: `systems/focus.js` `nearestShop` ekran merkezine en yakın dükkânı seçer (`StreetScene.update`).
- Saat: `effectiveHour` (otomatik gerçek saat ya da ayardaki sabit saat), `formatClock`. Sabit saatler: gündüz 12:00, akşam 18:45, gece 23:00.
- Ayar paneli HTML (`ui/SettingsPanel.js`, `ui/Overlay.js`, `ui/dom.js`): dil, müzik/yağmur/efekt sürgüleri (Adım 7'de sese bağlanacak), günün saati. Arka plana ya da Esc'e basınca kapanır.
- `art/icons.js`: `icon-note`, `icon-note-off`, `icon-gear` (8x8).

## Dünya ve kamera sınırı
- `systems/world.js`: `WORLD_WIDTH`, `LEFT_PAD = 70`, `canCenterOn`. Kamera sınırı soldan `LEFT_PAD` kadar geniştir; böylece ilk dükkânın (Çay Evi) merkezi de ekranın ortasına gelebilir ve alt bantta odak ona geçer. Yeni bir dükkân eklendiğinde `tests/world.test.js` onun ortalanabildiğini doğrular.
- Zemin ve uzak silüet dokuları bu payı kapsar (zemin x = -LEFT_PAD*PX, uzak katman x = -LEFT_PAD*PX*FAR_FACTOR).

## Dekor binalar
- `decor: true` işaretli cepheler oyun değildir: alt bant noktalarına, odağa ve tıklamaya girmez; sadece görseldir. Dükkân listesi `FACADES.filter((f) => !f.decor)` ile çıkar.
- `art/facades/apartment.js`: x -58, top 36, 58x144; üç katlı apartman (9 pencere, bir kısmı geceleri yanık), balkon ve çiçekler, çamaşır ipi, klima, çatıda su deposu ve anten. Çay Evi'nin soluna yaslanır; kamera sol payı (`LEFT_PAD`) sayesinde tamamı görülür, uzaylı da önünde yürüyebilir (yürüme sınırı `WALK_MARGIN - LEFT_PAD`).
- Yeni dekor bina: `art/facades/<ad>.js` içinde `decor: true`, listeye eklemek yeterli.

## Sokağın sonu
- `art/facades/park.js` (dekor): x 272, top 90, 58x90; büyük ağaç, iki çalı ve üstlerinde küçük çiçekler. Sokağı görsel olarak kapatır; arsanın ötesine gidilemez.
- Sağ sınır `WORLD_WIDTH = 330`: kamera aralığının ortalanabilir en sağı 240, arsanın merkezi (232) bunun içinde kalır. Uzaylı en fazla x 320'ye kadar yürür (ağacın önü). `tests/world.test.js` her cephenin sokağın içinde olduğunu doğrular; yeni dükkân eklenirse `WORLD_WIDTH` genişletilir ve park buna göre sağa kaydırılır.
