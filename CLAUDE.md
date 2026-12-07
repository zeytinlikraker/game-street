# Game Street

Oyunlarımın ana sayfası: pixel art, gezilebilir bir mahalle. Dükkânlara tıklayınca ilgili oyunun sayfasına gidilir.
Referans oyunlar: Tea House, Aquarium, Kedi Tamagotchi (zeytinlikraker.github.io altında).

## Durum
- Aşama: Adım 2 tamam (yeşil uzaylı, yürüme, kamera takibi).
- Sıradaki adım: Adım 3 (Çay Evi cephesi).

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
- Dükkânlar: Çay Evi (Tea House), Pet Shop (Aquarium), Kedi Evi (Kedi Tamagotchi), sonunda "Coming soon" arsası. Yeni oyun = `data/games.js` kaydı + `art/facades/` çizimi + iki dilde ad ve açıklama.
- Önizleme: sol Çay Evi, orta Pet Shop (vitrinde akvaryum), sağda yarım Kedi Evi; alt bantta dükkân adı, "Tap to enter" ve dükkân noktaları; üstte müzik, saat, EN|TR ve ayar.

## Adımlar
1. İskelet + sokak sahnesi: gerçek saatli gökyüzü, uzak silüet, kaldırım ve yol, kaydırma. (tamam)
2. Yeşil uzaylı: çizim, yürüme animasyonu, tıklanan yere gitme, kamera takibi. (tamam)
3. Çay Evi cephesi.
4. Pet Shop cephesi (vitrinde canlı akvaryum).
5. Kedi Evi, "Coming soon" arsası, `data/games.js`, dükkâna tıklayınca oyuna gitme.
6. HUD ve alt bant, dükkân noktaları, ayar paneli, i18n (TR/EN), kayıt (`game_street_settings`).
7. Ses: generatif lofi, yağmur, adım ve kapı efektleri.
8. Cozy detaylar: lambalar ve ışık yansımaları, yoldan geçenler, hava (yağmur), denge, README, GitHub Pages kontrolü.

## Teknoloji
- Phaser 3.60 (CDN), vanilla HTML/CSS/JS, ES modules, build adımı yok.
- Web Audio API, LocalStorage.
- Yerelde çalıştırma: proje klasöründe `npx serve` (veya `python -m http.server 8000`), testler `node --test`.

## Sahne notları
- Dünya genişliği `WORLD_SCREENS * ART_WIDTH` sanat pikseli; kamera sınırları buna göre.
- Katmanlar: gökyüzü (scrollFactor 0, depth 0), uzak silüet (0.5, depth 1), zemin (1, depth 2). Dükkânlar, uzaylı ve HUD bunların üstüne gelir.
- Zaman: `core/clock.js` saf fonksiyonlar (`skyAt`, `hourOf`, `mixColor`); sahne 30 sn'de bir `applyTime()` ile yeniden boyar.
- Zemin paleti `StreetScene.scenePalette`: gün, akşam ve gece paletleri arasında karanlık oranına göre karışır.
- Sokak düzeni (sanat pikseli): kaldırım 170-180, yol 180-214, alt bant 214-240.

## Uzaylı notları
- `art/alien.js` üç kare üretir (`alien-idle`, `alien-walk-a`, `alien-walk-b`, 16x22 sanat pikseli, sağa bakar; sola giderken `flipX`). Kareler BootScene'de oluşur.
- `objects/Alien.js`: hız 42 sanat pikseli/sn, yürüme döngüsü walkA-idle-walkB-idle (0.14 sn). Ayakları y 179'da (kaldırım).
- `systems/walk.js` saf: `clampTarget`, `stepToward`, `walkFrameIndex` (testli).
- Sahnede boş bir yere dokunmak (ya da tıklamak) uzaylıyı oraya yürütür ve kamera onu yumuşakça takip eder. Sürüklemek ya da ok tuşları takibi keser, sonraki dokunuşla geri gelir. Etkileşimli nesne (dükkân) üstündeki dokunuş yürümeyi tetiklemez (`hitTestPointer`).
