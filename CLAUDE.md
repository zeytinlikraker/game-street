# Game Street

Oyunlarımın ana sayfası: pixel art, gezilebilir bir mahalle. Dükkânlara tıklayınca ilgili oyunun sayfasına gidilir.
Referans oyunlar: Tea House, Aquarium, Kedi Tamagotchi (zeytinlikraker.github.io altında).

## Durum
- Aşama: Adım 7 tamam (generatif lofi, yağmur sesi, efektler, hava durumu).
- Sıradaki adım: Adım 8 (cozy detaylar: görsel yağmur, lambalar, yoldan geçenler, denge, README, GitHub Pages).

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
7. Ses: generatif lofi, yağmur, adım ve kapı efektleri. (tamam)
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
- `objects/Hud.js` (Phaser, sabit, depth 100): üstte müzik (`muted` aç/kapa), saat, EN|TR, ayar dişlisi; altta bant (y 428-480): dükkân noktaları, ad, "▶ ENTER/GİR" etiketi (yalnız oyun dükkânlarında) ve açıklama. ENTER düğmesine ya da banda dokunmak odaktaki oyuna götürür; bir noktaya dokunmak uzaylıyı o dükkâna yürütür. HUD alanlarına dokunmak uzaylıyı yürütmez.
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

## Ses (Adım 7)
- Hepsi Web Audio ile sentezlenir, dosya yok. Tarayıcı kuralı gereği ses ilk dokunuş/tuştan sonra başlar; sekme gizlenince durur (`audio/engine.js`).
- Kanallar: `music` (lofi), `rain`, `sfx`; her biri ayardaki 0-1 değerin karesiyle ölçeklenir (`audio/mood.js` `volumeCurve`). `muted` ana kanalı kapatır ve lofi'yi durdurur. Sürgüler (ayar paneli) bunlara bağlı.
- Lofi: `audio/lofi.js` sahneleme + `systems/music.js` saf mantık (BPM 72, 4 akor dizisi, her 4 ölçüde yenisi seçilir, sallantılı hi-hat, vinil çıtırtısı). `systems/random.js` tohumlu `rng` ile test edilir.
- Ton: `brightnessFor({ dark, raining })` tuşların alçak geçiren filtresini gece ve yağmurda kısar (2600 Hz gündüz; gece -900, yağmurda -300).
- Hava: `systems/weather.js` `isRaining(date)` saatlik tohumdan (~%30) deterministik; aynı saat içinde sabit. Yağmur sesi (`audio/ambience.js`) bu bayrakla yumuşakça açılıp kapanır; Adım 8'de görsel yağmur da aynı bayrağı kullanacak. Günün saati ayarı hava durumunu etkilemez, hava gerçek saate bağlıdır.
- Efektler (`audio/sfx.js`): `step` (uzaylı adımı), `click` (HUD), `focus` (odak başka dükkâna geçince), `bell` (oyuna girerken; yönlendirme 280 ms gecikir ki zil duyulsun).
- Test: `tests/audio.test.js` sahte AudioContext ile tüm sesleri ve lofi zamanlamasını çalıştırır (gerçek ses tarayıcıda duyulur).

## Oyuna giriş (hata düzeltmesi)
- `StreetScene.openGame`: `leaving` bayrağı çift gidişi önler; gidiş etkisiz kalırsa (engel, ağ hatası, tarayıcı Geri ile dönüş) takılı kalmasın diye 1.5 sn sonra ve `pageshow` (`persisted`, bfcache dönüşü) olunca sıfırlanır. Yönlendirme zil sesine bağlı değildir (zil `try/catch` içinde, yönlendirme önce zamanlanır).
- Alt bandın sağındaki "▶ ENTER / GİR" artık çerçeveli gerçek bir düğmedir (`Hud.button`, 66x22, üzerine gelince açılır); "Yakında" arsasında gizlenir ve tıklanamaz. Bandın kendisine dokunmak da hâlâ odaktaki oyuna götürür.

## Tarayıcıda deneme (sandbox)
- Phaser npm'den (`phaser@3.60.0`, `dist/phaser.min.js`) alınır, `python3 -m http.server` ile klasör sunulur, Playwright + `/usr/bin/google-chrome` ile sayfa açılır. CDN adresi `page.route('**/cdn.jsdelivr.net/**')` ile yerel dosyaya yönlendirilir, oyun adresleri `page.route('**/zeytinlikraker.github.io/**')` ile yakalanır (HTTP 204 dönerse sayfa yerinde kalır, "gidiş etkisiz" senaryosunu taklit eder).
- Canvas 360x480; sayfa koordinatı = canvas kutusu + oyun koordinatı * (kutu genişliği / 360). HUD: dükkân noktaları y 437, ENTER düğmesi (340, 453), dişli (342, 14), EN (268, 14), TR (306, 14), müzik (18, 14).
- Not: dükkân cephelerine tıklamak oyuna gider; yürüme testi için yolun (y ~395) üstüne tıklanır.

## Adım 8 (tamam)
- Görsel yağmur (objects/Rain.js, systems/rain.js), gloom() ile kasvetli gökyüzü/zemin + ıslak yol parlamaları.
- Sokak lambaları (systems/lamps.js LAMP_XS, objects/Lamps.js): gece/yağmurda ışık+yol havuzu.
- Yoldan geçenler (systems/passersby.js, objects/Passersby.js, art/people.js): MAX 2, %22 kedi, yağmurda şemsiye.
- Test: tests/weather-visuals.test.js (66 test geçti). Tarayıcıda gündüz/gece/yağmur ekran görüntüleri hatasız.
- Açık: repo adı, oyunların ?lang= desteği.

## Oyunlar projeye alındı (2026-12-07)
- Üç oyunun kopyası `games/tea-house`, `games/aquarium`, `games/kedi-tamagotchi` altında (kaynak: `C:\dev\Tea House`, `C:\dev\Aquarium`, `C:\dev\kedi-tamagotchi`; orijinallere dokunulmadı, CLAUDE.md/README/.gitignore/package.json kopyalanmadı). Kopyalar kendi başına çalışır; tek ortak parça `shared/back.js`.
- `shared/back.js`: yalnız `goHome()` dışa aktarır (Game Street'e dönüş). DOM düğmesi kaldırıldı; her oyunda Phaser HUD'unda ev ikonlu düğme var: Tea House üst çubuk (ses düğmesinin solu), Aquarium sağ üst (ayar ikonunun solu), Kedi üst şerit (dolap düğmesinin solu). Oyun sayfaları `index.html`'inde back.js etiketi yok; import yolu `../../../../shared/back.js` (oyunun `src/<klasör>/` içinden).
- `src/data/games.js` artık göreli adresler kullanır (`games/<id>/`), `gameLink` göreli adresle çalışır, `?lang=` eklenir. Test: sayfa dosyasının var olduğunu da denetler.
- Aynı origin (zeytinlikraker.github.io) üzerinde kayıt anahtarları aynı: Tea House `cay_evi_*`, Aquarium `aquarium_*`, Kedi `kedi_*`/SAVE_KEY. Eski adreslerdeki ilerleme kopyalarla paylaşılır.
- Farklar: Kedi Tamagotchi 480x360 yatay, DOM ağırlıklı (stat çubukları, butonlar, Google Fonts `Press Start 2P`), yalnız Türkçe, kodda yinelenen dosyalar var (`scenes/SoundManager.js`, `scenes/CatSprite.js`, `scenes/StatsUI.js` ile `audio/`, `sprites/`, `ui/` kopyaları). Tea House ve Aquarium yalnız İngilizce (`i18n/en.js`).
- Sıradaki fikir: masaüstü pencere (Electron, her zaman üstte, 360x480); Kedi için pencere boyutu değişimi veya yeniden düzen gerekir.
- Test: kök `node --test` oyunların `tests/` klasörlerini de çalıştırır (176 test geçti).

## Kedi Tamagotchi'yi diğer oyunlara uydurmak (tamamlandı; Yapılacaklar kaldı)
Hedef: `games/kedi-tamagotchi` Tea House / Aquarium ile aynı biçimde olsun: 360x480 dikey tuval, PX=2 sanat pikseli, sistem fontu (Google Fonts `Press Start 2P` yok), HUD ve butonlar Phaser içinde (DOM değil), Overlay/SettingsPanel/Settings/i18n yapısı, 30 fps, `audio.noAudio`, `input.windowEvents:false`, `Scale.FIT`. Masaüstü pencere fikri için (hep üstte, yanda açık) ekran 360x480 sabit olmalı. Orijinal repo `C:\dev\kedi-tamagotchi` değişmez; çalışma yalnız bu projedeki kopyada.

Mevcut durum (`games/kedi-tamagotchi`):
- 480x360 yatay, FIT. Eski mimari: `src/scenes/` içinde 17 sahne (Boot 64 KB doku üretimi, Intro, Game 43 KB, GameSelect, IdCard, Wardrobe, 11 mini oyun: Bird, Dream, Fish, Fly, Loot, Memory, Milk, Mouse, Tetris, Word, Yarn).
- Kodda yinelenen dosyalar var: `scenes/SoundManager.js` ve `audio/SoundManager.js`, `scenes/CatSprite.js` ve `sprites/CatSprite.js`, `scenes/StatsUI.js` ve `ui/StatsUI.js`. Hangisinin import edildiği kontrol edilip kullanılmayanlar silinmeli (silme aracı yok: önce kullanılmayanı boş bırakmak yerine kopyayı dışarıda bırak, yeni yapıyı yeniden kur).
- HUD DOM'da: `index.html` içinde `#cat-name-display`, `#custom-name-input`, `#stats-overlay` (5 çubuk: hunger, happiness, energy, cleanliness, fun), `#action-buttons` (feed, pet, play, sleep, bath, wake, medicine), `#mute-row` (bgm, sfx, wardrobe, reset), `#status-message`. `GameScene` bu elemanlara `getElementById` ile bağlı.
- Kayıt: `localStorage` SAVE_KEY (GameScene içinde), `kedi_bgm_muted`, `kedi_sfx_muted`. Eski kayıtlar bozulmamalı (aynı origin'de orijinal oyunla paylaşılıyor).
- Oyun şu an yalnız Türkçe. Tea House ve Aquarium yalnız İngilizce: üçüne de `i18n/tr.js` + `?lang=` okuma eklenecek (Game Street dili `?lang=tr|en` olarak gönderiyor).
- Emoji ikonlar (🍖💖 vb.) sistem emojisine bağlı: pixel ikonlarla değiştirilmeli.

### İlerleme (Kedi uyarlaması)
Kararlar: kedi ölçeği 3 kalır (kitten 2, young 2.5); isim girişi yok, hazır isim listesinden seçilir (`systems/names.js`, TR ve EN ayrı 20 isim); tüm metinler çevrilir, Türkçe korunur (`i18n/tr.js`, `i18n/en.js`; dil `?lang=` yoksa tarayıcıdan).
- Adım 1 tamam (inceleme). Kullanılan dosyalar `audio/SoundManager.js`, `sprites/CatSprite.js`, `ui/StatsUI.js`; `scenes/` altındaki üç kopya kullanılmıyor (silme aracı olmadığı için duruyor, elle silinebilir).
- Adım 2 tamam: tuval 360x480, 30 fps, `noAudio`, `windowEvents:false`. `art/layout.js` sabitleri (oda 0,104 360x288; kedi sınırları, yatak, kase, tuvalet). HUD Phaser'da (`ui/StatsUI.js`, `ui/Button.js`, `ui/theme.js`; depth 1000+): üst şerit (ad, dolap, müzik, ses, sıfırla), 2 sütun durum çubukları, alt sırada 7 aksiyon düğmesi, mesaj balonu, sıfırlama onay kutusu. `StatsUI` API'si eskisiyle aynı (`update`, `showMessage`, `setButtonEnabled('btn-feed')`, `updateSleepButtons`). Pixel ikonlar `art/icons.js` (8x8). Oda arka planı 360 genişliğe yeniden yerleştirildi (`BootScene`, `translateCanvas`). `IntroScene` yeniden yazıldı (renk + hazır isim). DOM HUD ve Google Fonts kaldırıldı. Kayıt şeması değişmedi.
- Adım 3 tamam: 11 mini oyun 360x480'e yeniden yerleştirildi (sistem fontu, `t()` ile TR/EN); `GameSelectScene` (2 sütun, pixel ikonlar, talimat paneli), `IdCardScene` (`<` `>` ile hazır isim seçimi, `cat-renamed` olayı) ve `WardrobeScene` (dikey, pixel aksesuar ikonları) yeniden yazıldı. Not: renk değişince `cat_sheet` dokusu yeniden üretildiği için dokuya bağlı animasyonlar (`wardrobe_idle`, `idcard_idle`, `cat_*`) silinip yeniden kurulmalı; yoksa `sourceSize` null hatası verir.
- Adım 4 tamam: `audio/SoundManager.js` aynı API ile yeniden yazıldı; müzik Tea House'taki generatif lofi (`audio/lofi.js`, `audio/synth.js`), mini oyunlarda da kesilmez (`startGameBGM/stopGameBGM` kalktı). Efektler eski retro sesler. `core/Settings.js` (`kedi_settings`: music/effects 0-1, `musicMuted`, `sfxMuted`) eski `kedi_bgm_muted`/`kedi_sfx_muted` anahtarlarını okur ve yazmaya devam eder (orijinal oyunla uyumlu). Sürgülü ayar paneli yok, HUD'da iki aç/kapa düğmesi var. Test: `tests/settings.test.js`.
- Adım 5 tamam: üç oyunda `i18n/index.js` (`detectLanguage`: `?lang=tr|en`, sonra tarayıcı dili, yoksa en; `getLanguage`), `i18n/tr.js` ve `main.js` dili ayarlar (`document.documentElement.lang` dahil). Tea House 187 anahtar, Aquarium 82, Kedi 226. Testler anahtar kümesi ve `{yer}` tutucularını denetler. Tea House'ta konuşma balonundan müşteri adı kaldırıldı (`customer.*` çevirileri silindi). Oyun içi dil düğmesi yok; dil Game Street'ten `?lang=` ile gelir.
- Adım 6 tamam: testler (Kedi 14, Tea House 9, Aquarium 5; hepsi `node --test` ile) ve Chrome doğrulaması (üç oyun TR/EN, Kedi'de 11 mini oyun + menüler, eski kayıt, renk değiştirme). Bilinen not: Tea House `audio/lofi.js` içinde `createDelay(1)` ama gecikme 1.25 sn (tarayıcı 1'e kırpar, uyarı verir; Tea House ve Kedi aynı sesi çalsın diye dokunulmadı).

Ayarlar (tamam): ses ayarları tek ortak kayıtta: `localStorage['game_street_audio']` = `{music, sfx, rain, musicOn, sfxOn}` (`shared/audioSettings.js`: `cleanAudio`, `loadAudio(storage, eskiAyarlar)`, `saveAudio`). Game Street ve üç oyunun `core/Settings.js` dosyaları ses alanlarını buradan okur/yazar; oyuna özgü ayarlar kendi kaydında kalır (Street: lang/time/lastGame; Tea House: dim/autoInvite/scenery; Aquarium: dim/time). Eski kayıtlar ilk açılışta taşınır (Tea House master/effects/ambience/muted; Aquarium volume/music; Kedi `kedi_settings`, `kedi_bgm_muted`, `kedi_sfx_muted`; Kedi eski anahtarları yazmaya devam eder). Her ayar panelinde aynı denetimler: Müzik ve Efekt (aç/kapa + sürgü); Street ve Tea House'ta ek olarak Yağmur. Kedi'ye DOM `SettingsPanel` eklendi (HUD'da dişli). Aquarium müzik seviyesi `MUSIC_LEVEL` ile dengelendi. Tea House `M` tuşu müzik+efekti birlikte açıp kapatır. Kararlar: oyun sayfaları arasında kesintisiz lofi yapılmayacak (her oyun kendi sayfasında aynı lofi'yi çalar). Kural: asla `git commit` yapma; commit'i kullanıcı yapar.

Önerilen adımlar (her adımda onay):
1. Kedi koduna ve kayıt şemasına bakıp ne korunacağını belirle (kedi çizimi, mini oyun mantıkları, kayıt). Mini oyunların hangi koordinat sistemine bağlı olduğunu çıkar (çoğu 480x360 sabit).
2. Tuvali 360x480 yap: Game sahnesini dikey düzene çevir (kedi ortada, üstte durum çubukları, altta aksiyon butonları), HUD'u Phaser içine al, DOM elemanlarını kaldır. Tea House'un `HudControls`/`Button`/`Overlay` kalıplarını örnek al.
3. Mini oyunları 360x480'e uyarla (tek tek; ölçekleme yerine yeniden yerleşim).
4. Ses/ayarlar: Tea House/Aquarium `Settings` + `AudioEngine` kalıbı; müzik ve efekt ayrı açılıp kapanır (Game Street'te de böyle). Kedi müziği değişir: üç oyunda aynı lofi çalar.
5. TR/EN: üç oyun için `i18n` ve `?lang=`.
6. Test + tarayıcı doğrulaması, README/CLAUDE.md güncelle.

Doğrulama tarifi (sandbox): `/tmp/phaser` içinde `npm i phaser@3.60.0`, `python3 -m http.server 8765` ile proje klasörü, Playwright (python) + `/usr/bin/google-chrome`, `**/cdn.jsdelivr.net/**` isteğini yerel `phaser.min.js`'e yönlendir, `**/fonts.googleapis.com/**` boş CSS dön. Sayfa adresi `http://localhost:8765/games/kedi-tamagotchi/index.html`, görünüm 376x496.
