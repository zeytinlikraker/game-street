import { goHome } from '../../../../shared/back.js';
import CatSprite from '../sprites/CatSprite.js';
import StatsUI   from '../ui/StatsUI.js';
import { soundManager } from '../audio/SoundManager.js';
import { generateCatSheet } from './BootScene.js';
import { t } from '../i18n/index.js';
import { ROOM, CAT_START, BOWL, LITTER, WINDOW_VIEW, CAT_BOUNDS } from '../art/layout.js';
import { FONT } from '../ui/theme.js';
import Overlay from '../ui/Overlay.js';
import SettingsPanel from '../ui/SettingsPanel.js';

const SAVE_KEY = 'kedi_tamagotchi_save';

// Stat azalma hızları (her tick = 1 saniye)
const DECAY = {
  hunger:      1 / 30,   // 30 saniyede 1 puan
  happiness:   1 / 45,
  energy:      1 / 60,
  cleanliness: 1 / 90,
  fun:         1 / 40,   // 40 saniyede 1 puan
};

// Eylem artışları
const GAIN = {
  feed:    { hunger: 30 },
  pet:     { happiness: 20 },
  bath:    { cleanliness: 40 },
  sleep_per_tick: { energy: 1 / 5 }, // uyurken enerji kazanır
};

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this._initData = data || {};
    this._stats = this._loadStats();
    this._sleeping = false;
    this._dead = false;
    this._actionLocked = false;

    // Kedi adı ve rengi — IntroScene'den veya save'den
    const save = this._loadRaw();
    this._catName  = this._initData.catName  || (save && save.catName)  || 'Misir';
    this._catColor = this._initData.catColor || (save && save.catColor) || 'orange';

    // Tuvalet sistemi
    this._litterDirt = (save && save.litterDirt !== undefined) ? save.litterDirt : 0;
    this._poopSprites = [];
    this._litterSprite = null;
    this._toiletTimer = null;
    this._catInToilet = false;

    // Hastalık sistemi
    this._isSick = (save && save.isSick) || false;
    this._sickTimer = 0;       // kirli tuvalet + düşük temizlik kaç saniyedir
    this._immunity = (save && save.immunity) || 0; // ilaç sonrası bağışıklık süresi (sn)

    // Ziyaretçi kedi
    this._visitorCat = null;
    this._visitorTimer = 0;
    this._lastVisitorTime = 0;

    // Sekme arka plan takibi
    this._lastActiveTime = null;
    this._resetting = false;

    // Kedi yaş aşaması
    this._birthDate   = (save && save.birthDate)   || new Date().toISOString();
    const diffDays = Math.floor((Date.now() - new Date(this._birthDate)) / (1000*60*60*24));
    this._currentAgeStage = diffDays <= 2 ? 'kitten' : diffDays <= 6 ? 'young' : 'adult';

    // Kedi kimlik kartı istatistikleri
    this._totalFeeds  = (save && save.totalFeeds)  || 0;
    this._totalPets   = (save && save.totalPets)   || 0;
    this._totalGames  = (save && save.totalGames)  || 0;
    this._totalBaths  = (save && save.totalBaths)  || 0;
    this._totalCleans = (save && save.totalCleans) || 0;
  }

  create() {
    this.add.image(ROOM.x, ROOM.y, 'room_bg').setOrigin(0, 0);
    this.game.events.on('cat-renamed', this._onRenamed, this);
    this.events.once('shutdown', () => this.game.events.off('cat-renamed', this._onRenamed, this));

    // Gece modu elementleri (arkaplanın üstünde, kedinin altında)
    this._createNightElements();

    // Kedi (yaş aşamasına göre scale)
    this._cat = new CatSprite(this, CAT_START.x, CAT_START.y, this._currentAgeStage);
    this._petTriggered = false;
    this._cat.enablePointerInteraction(() => this._onCatPet());

    // Oda tıklama — kedi tıklanan yere yürüsün
    this._uiTriggered = false;
    this.input.on('pointerdown', (ptr) => {
      if (this._petTriggered || this._uiTriggered) {
        this._petTriggered = false;
        this._uiTriggered = false;
        return;
      }
      if (this._sleeping || this._dead || this._catInToilet) return;
      if (ptr.y < ROOM.y || ptr.y > ROOM.y + ROOM.h) return;
      this._cat.walkTo(ptr.x, ptr.y);
    });

    // UI
    const act = (fn) => () => {
      this._ensureSound();
      soundManager.playClick();
      fn();
    };
    this._ui = new StatsUI(this, {
      name: this._catName,
      onName: () => this._showIdCard(),
      onHome: goHome,
      onWardrobe: act(() => this._openWardrobe()),
      onMusic: () => {
        this._ensureSound();
        this._ui.setMusicMuted(soundManager.toggleBGM());
      },
      onSettings: () => {
        this._ensureSound();
        this._settingsPanel.open();
      },
      onReset: () => this._resetGame(),
      actions: {
        feed: act(() => this._action_feed()),
        pet: act(() => { this._onCatPet(); this._petTriggered = false; }),
        play: act(() => this._action_play()),
        sleep: act(() => this._action_sleep()),
        bath: act(() => this._action_bath()),
        wake: act(() => this._wakeUp(false)),
        medicine: act(() => this._giveMedicine()),
      },
    });
    this._ui.update(this._stats);
    this._ui.updateSleepButtons(false);
    this._ui.setStage(this._currentAgeStage);
    this._ui.setMusicMuted(soundManager.bgmMuted);
    this._settingsPanel = new SettingsPanel(soundManager.settings, new Overlay(document.getElementById('game-wrapper')));
    soundManager.settings.onChange(() => this._ui.setMusicMuted(soundManager.bgmMuted));
    this._ui.setSick(this._isSick);

    this.add.image(BOWL.x, BOWL.y, 'food').setScale(2).setAlpha(0.85).setDepth(BOWL.y);

    // Kedi tuvaleti
    this._createLitterBox();

    // Stat azalma timer (saniyede bir tick)
    this.time.addEvent({
      delay: 1000,
      callback: this._tick,
      callbackScope: this,
      loop: true,
    });

    // Uyku kazanım timer
    this._sleepGainTimer = this.time.addEvent({
      delay: 1000,
      callback: this._sleepTick,
      callbackScope: this,
      loop: true,
      paused: true,
    });

    // Otomatik kayıt — 10 saniyede bir
    this.time.addEvent({
      delay: 10000,
      callback: this._save,
      callbackScope: this,
      loop: true,
    });

    // Başlangıçta stat'a göre durum belirle
    this._evaluateCatState();

    // Büyüme kontrolü (5 dakikada bir, yetişkin olunca durur)
    if (this._currentAgeStage !== 'adult') {
      this._growthTimer = this.time.addEvent({
        delay: 300000,
        callback: this._checkGrowth,
        callbackScope: this,
        loop: true,
      });
    }

    // ── SEKME ARKA PLAN TAKİBİ ──────────────────────────────────
    document.addEventListener('visibilitychange', () => {
      if (this._resetting) return;
      if (document.hidden) {
        this._lastActiveTime = Date.now();
        this._save();
      } else {
        this._applyOfflineDecay();
        // Phaser input sistemini resetle (arkadan dönünce input donması)
        setTimeout(() => {
          if (this.input) {
            this.input.enabled = false;
            this.input.enabled = true;
          }
        }, 100);
      }
    });

    // Phaser focus event'i ile de resetle
    this.game.events.on('focus', () => {
      if (this.input) {
        this.input.enabled = false;
        this.time.delayedCall(50, () => {
          if (this.input) this.input.enabled = true;
        });
      }
    });

    // ── SES ──────────────────────────────────────────────────────
    this._soundInited = false;
    this._warningPlayed = false;

    // Kayıtlı aksesuarları uygula
    this._applyLoadedAccessories();

    // Başlangıçta hasta ise state uygula
    if (this._isSick) {
      this.time.delayedCall(500, () => this._cat.setState('sick'));
    }

    // Hastalık kontrolü (30 saniyede bir)
    this.time.addEvent({
      delay: 30000,
      callback: this._checkSickness,
      callbackScope: this,
      loop: true,
    });

    // Ziyaretçi kedi kontrolü (2 dakikada bir)
    this.time.addEvent({
      delay: 120000,
      callback: this._checkVisitorCat,
      callbackScope: this,
      loop: true,
    });

    // İlk kullanıcı etkileşiminde ses başlat
    this.input.on('pointerdown', () => this._ensureSound(), this);
  }

  update() {
    // Kedi depth'ini y pozisyonuna göre güncelle + aksesuarları takip ettir
    if (this._cat && this._cat.sprite) {
      this._cat.sprite.setDepth(this._cat.sprite.y);
      this._cat.updateAccessories();
    }
  }

  _ensureSound() {
    if (this._soundInited) {
      soundManager.resume();
      return;
    }
    this._soundInited = true;
    soundManager.init();
    soundManager.resume();
    soundManager.startBGM();
  }

  // ── STAT AZALMA ─────────────────────────────────────────────────
  _tick() {
    if (this._dead) return;
    if (this._sleeping) return; // uyurken azalma yok

    for (const key of Object.keys(DECAY)) {
      this._stats[key] = Math.max(0, this._stats[key] - DECAY[key]);
    }

    // Tuvalet çok kirliyse temizlik ekstra azalır
    if (this._litterDirt >= 4) {
      this._stats.cleanliness = Math.max(0, this._stats.cleanliness - 0.03);
    }

    // Fun düşükse happiness ekstra azalır (kedi sıkılmaktan mutsuz)
    if (this._stats.fun < 20) {
      this._stats.happiness = Math.max(0, this._stats.happiness - DECAY.happiness * 0.5);
    }

    // Hasta kedi — statlar %50 daha hızlı azalır
    if (this._isSick) {
      for (const key of Object.keys(DECAY)) {
        this._stats[key] = Math.max(0, this._stats[key] - DECAY[key] * 0.5);
      }
    }

    // Bağışıklık sayacı
    if (this._immunity > 0) this._immunity--;

    this._ui.update(this._stats);
    this._evaluateCatState();
    this._checkDeath();
  }

  _sleepTick() {
    if (!this._sleeping || this._dead) return;
    this._stats.energy = Math.min(100, this._stats.energy + GAIN.sleep_per_tick.energy);
    // Uyurken mutluluk ve temizlik hafif azalsın
    this._stats.happiness   = Math.max(0, this._stats.happiness   - 0.005);
    this._stats.cleanliness = Math.max(0, this._stats.cleanliness - 0.003);
    this._ui.update(this._stats);

    // Enerji dolunca otomatik uyan
    if (this._stats.energy >= 100) {
      this._wakeUp(true);
    }
  }

  // ── DURUM DEĞERLENDİRME ─────────────────────────────────────────
  _evaluateCatState() {
    if (this._dead || this._sleeping) return;
    // Kedi yürüyorken state değiştirme (tween kesilir)
    if (this._cat.isWalking) return;
    // Happy animasyonu koruma süresi — 2 sn boyunca override etme
    if (this._happyUntil && Date.now() < this._happyUntil) return;
    // Hasta kedi — sick state korunur
    if (this._isSick) {
      if (this._cat.state !== 'sick') this._cat.setState('sick');
      return;
    }

    const s = this._stats;

    // Öncelik sırasına göre yüz ifadesi belirle
    let targetState = 'idle';

    if (s.hunger < 25) {
      targetState = 'hungry';       // aç — üzgün yüz
    } else if (s.energy < 25) {
      targetState = 'tired';        // yorgun — yarı kapalı gözler
    } else if (s.cleanliness < 25) {
      targetState = 'hungry';       // kirli — üzgün yüz (aynı ifade)
    } else if (s.fun < 25) {
      targetState = 'bored';        // sıkılmış — yana bakan gözler
    }

    // Sadece farklıysa değiştir (gereksiz state geçişi önle)
    if (this._cat.state !== targetState) {
      this._cat.setState(targetState);
    }

    // Herhangi bir stat 15'in altına düşünce uyarı sesi
    const anyLow = s.hunger < 15 || s.happiness < 15 || s.energy < 15 || s.cleanliness < 15 || s.fun < 15;
    if (anyLow && !this._warningPlayed) {
      this._warningPlayed = true;
      soundManager.playWarning();
    } else if (!anyLow) {
      this._warningPlayed = false;
    }
  }

  _checkDeath() {
    const s = this._stats;
    if (s.hunger <= 0 && s.happiness <= 0 && s.energy <= 0) {
      this._dead = true;
      this._cat.setState('dead');
      soundManager.playGameOver();
      this._ui.showMessage(t('msg.sad'), 5000);
      // Tüm butonları devre dışı bırak (wake hariç)
    ['btn-feed','btn-pet','btn-play','btn-sleep','btn-bath','btn-wake','btn-medicine'].forEach(id => {
        this._ui.setButtonEnabled(id, false);
      });
      // 5 saniye sonra canlandır (mercy mechanic)
      this.time.delayedCall(5000, () => {
        this._dead = false;
        this._stats.hunger      = 30;
        this._stats.happiness   = 30;
        this._stats.energy      = 30;
        this._stats.cleanliness = 30;
        this._ui.update(this._stats);
        this._cat.setState('idle');
        this._ui.updateSleepButtons(false);
        ['btn-feed','btn-pet','btn-play','btn-bath'].forEach(id => {
          this._ui.setButtonEnabled(id, true);
        });
        this._ui.showMessage(t('msg.recovered'), 3000);
      });
    }
  }

  // ── EYLEMLER ────────────────────────────────────────────────────
  _onCatPet() {
    this._petTriggered = true;
    if (this._actionLocked || this._dead || this._sleeping) return;
    this._applyGain({ happiness: 15 });
    this._happyUntil = Date.now() + 2000;
    this._cat.setState('happy');
    this._ui.showMessage(t('msg.pet'), 1500);
    this._totalPets++;
    soundManager.playPurr();
    this._save();
  }

  _action_feed() {
    if (this._actionLocked || this._dead || this._sleeping) return;
    if (this._stats.hunger >= 95) {
      this._ui.showMessage(t('msg.notHungry'), 1800);
      return;
    }
    this._lockAction(1500);
    this._applyGain(GAIN.feed);
    this._happyUntil = Date.now() + 2000;
    this._cat.setState('happy');

    // Yemek animasyonu - yiyecek sprite kediye gider
    const food = this.add.image(BOWL.x, BOWL.y, 'food').setScale(3);
    this.tweens.add({
      targets: food,
      x: this._cat.x,
      y: this._cat.y - 50,
      scale: 1,
      duration: 600,
      ease: 'Power2',
      onComplete: () => food.destroy(),
    });

    this._totalFeeds++;
    soundManager.playFeed();
    this._ui.showMessage(t('msg.fed'), 2000);
    this._save();

    // Tok olunca kısa süre sonra tuvalete gitsin
    if (this._stats.hunger >= 90) {
      this.time.delayedCall(5000, () => {
        if (!this._sleeping && !this._dead && !this._catInToilet) {
          this._catNeedToilet();
        }
      });
    }
  }

  _action_play() {
    if (this._actionLocked || this._dead || this._sleeping) return;
    if (this._stats.energy < 15) {
      this._ui.showMessage(t('msg.tooTired'), 2000);
      return;
    }
    // Butonları kilitle (mini oyun sırasında basılmasın)
    this._setButtonsEnabled(false);
    // Oyun seçme ekranını aç
    this.scene.launch('GameSelectScene', {
      onSelect: (gameKey) => {
        this.scene.launch(gameKey, {
          onComplete: (bonus) => this._onMiniGameComplete(bonus),
        });
      },
      onCancel: () => {
        this._setButtonsEnabled(true);
        this.scene.resume('GameScene');
      },
    });
    this.scene.pause('GameScene');
  }

  _onMiniGameComplete(bonus) {
    soundManager.startBGM();
    this.scene.resume('GameScene');
    this._setButtonsEnabled(true);
    if (bonus > 0) {
      this._totalGames++;
      this._applyGain({ happiness: 15 + bonus, energy: -10, fun: 20 + bonus });
      this._happyUntil = Date.now() + 2000;
      this._cat.setState('happy');
      this._ui.update(this._stats);
      this._ui.showMessage(t('msg.playDone', { n: 15 + bonus }), 2000);
    } else {
      this._ui.showMessage(t('msg.playQuit'), 1500);
    }
    this._save();
  }

  _action_sleep() {
    if (this._actionLocked || this._dead || this._sleeping) return;
    this._sleeping = true;
    this._cat.setState('sleeping');
    this._ui.updateSleepButtons(true);
    this._ui.showMessage(t('msg.goodNight'), 2000);
    soundManager.playSleep();
    this._showNight();
    this._sleepGainTimer.paused = false;
    this._save();

    // 3 saniye sonra rüya butonu göster
    this._dreamBtnTimer = this.time.delayedCall(3000, () => {
      if (this._sleeping) this._showDreamButton();
    });
  }

  _wakeUp(auto = false) {
    if (!this._sleeping) return;
    this._sleeping = false;
    this._sleepGainTimer.paused = true;
    this._cat.setState('idle');
    this._ui.updateSleepButtons(false);
    soundManager.playWake();
    this._hideNight();
    this._hideDreamButton();
    if (this._dreamBtnTimer) { this._dreamBtnTimer.remove(); this._dreamBtnTimer = null; }
    this._ui.showMessage(t(auto ? 'msg.rested' : 'msg.morning'), 2000);
    this._save();
  }

  _action_bath() {
    if (this._actionLocked || this._dead || this._sleeping) return;
    if (this._stats.cleanliness >= 95) {
      this._ui.showMessage(t('msg.alreadyClean'), 1800);
      return;
    }
    this._lockAction(3000);
    this._cat.setState('bathing');
    soundManager.playBath();
    this.time.delayedCall(2800, () => {
      this._applyGain(GAIN.bath);
      if (this._cat.state === 'bathing') this._cat.setState('idle');
      this._totalBaths++;
      this._ui.showMessage(t('msg.cleaned'), 2000);
      this._save();
    });
  }

  // ── GECE MODU ───────────────────────────────────────────────────
  _createNightElements() {
    // Tüm ekranı kaplayan hafif karanlık overlay
    this._nightOverlay = this.add.rectangle(ROOM.x, ROOM.y, ROOM.w, ROOM.h, 0x0a0a1e)
      .setOrigin(0, 0).setAlpha(0).setDepth(0);

    // Pencere üzerine gece gökyüzü (pencere: x=30, y=30, w=90, h=70)
    this._nightWindow = this.add.rectangle(WINDOW_VIEW.x, WINDOW_VIEW.y, WINDOW_VIEW.w, WINDOW_VIEW.h, 0x0a1628)
      .setAlpha(0).setDepth(1);

    // Ay (pencere içinde)
    this._moon = this.add.image(WINDOW_VIEW.x - 14, ROOM.y + 50, 'moon')
      .setScale(2.5).setAlpha(0).setDepth(2);

    // Yıldızlar (pencere içinde)
    this._stars = [];
    const starPositions = [
      { x: 28, y: 42 }, { x: 81, y: 38 },
      { x: 41, y: 72 }, { x: 68, y: 55 },
      { x: 91, y: 75 }, { x: 56, y: 40 },
    ].map((p) => ({ x: p.x, y: p.y + ROOM.y }));
    starPositions.forEach(pos => {
      const star = this.add.image(pos.x, pos.y, 'star')
        .setScale(Phaser.Math.FloatBetween(1, 1.8))
        .setAlpha(0).setDepth(2);
      this._stars.push(star);
    });

    this._isNight = false;
  }

  _showNight() {
    if (this._isNight) return;
    this._isNight = true;

    // Oda karanlık overlay
    this.tweens.add({
      targets: this._nightOverlay,
      alpha: 0.3,
      duration: 800,
      ease: 'Sine.easeInOut',
    });

    // Pencere gece gökyüzü
    this.tweens.add({
      targets: this._nightWindow,
      alpha: 0.9,
      duration: 800,
      ease: 'Sine.easeInOut',
    });

    // Ay belirsin
    this.tweens.add({
      targets: this._moon,
      alpha: 1,
      duration: 1000,
      delay: 300,
      ease: 'Sine.easeInOut',
    });

    // Yıldızlar belirsin + twinkle
    this._stars.forEach((star, i) => {
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.6, 1),
        duration: 600,
        delay: 400 + i * 120,
        ease: 'Sine.easeInOut',
      });
      // Twinkle efekti
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.3, 0.5),
        duration: Phaser.Math.Between(800, 1500),
        delay: 1200 + i * 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });
  }

  _hideNight() {
    if (!this._isNight) return;
    this._isNight = false;

    // Tüm twinkle tween'lerini durdur
    this._stars.forEach(star => {
      this.tweens.killTweensOf(star);
    });

    // Overlay fade-out
    this.tweens.add({
      targets: this._nightOverlay,
      alpha: 0,
      duration: 600,
      ease: 'Sine.easeInOut',
    });

    // Pencere fade-out
    this.tweens.add({
      targets: this._nightWindow,
      alpha: 0,
      duration: 600,
      ease: 'Sine.easeInOut',
    });

    // Ay fade-out
    this.tweens.add({
      targets: this._moon,
      alpha: 0,
      duration: 500,
      ease: 'Sine.easeInOut',
    });

    // Yıldızlar fade-out
    this._stars.forEach((star, i) => {
      this.tweens.add({
        targets: star,
        alpha: 0,
        duration: 400,
        delay: i * 50,
        ease: 'Sine.easeInOut',
      });
    });
  }

  // ── AKSESUAR / DOLAP SİSTEMİ ─────────────────────────────────────
  _openWardrobe() {
    if (this.scene.isActive('WardrobeScene')) return;

    this.scene.launch('WardrobeScene', {
      catSprite: this._cat,
      currentSlots: this._cat.getAccessoryKeys(),
      ageStage: this._currentAgeStage,
      currentColor: this._catColor,
      onColorChange: (newColor) => {
        this._catColor = newColor;
        // Üst barda renk label güncellenemez ama save'e yazılır
      },
      onClose: (slots, newColor) => {
        if (newColor && newColor !== this._catColor) {
          this._catColor = newColor;
        }
        this._save();
      },
    });
  }

  _applyLoadedAccessories() {
    try {
      const save = this._loadRaw();
      if (!save || !save.accessories) return;

      const ACCESSORY_TEXTURES = {
        hat: 'acc_hat', ribbon: 'acc_ribbon', crown: 'acc_crown', flower: 'acc_flower',
        bowtie: 'acc_bowtie', collar: 'acc_collar', scarf: 'acc_scarf',
        sunglasses: 'acc_sunglasses', glasses: 'acc_glasses',
      };

      for (const [slot, key] of Object.entries(save.accessories)) {
        if (key && ACCESSORY_TEXTURES[key]) {
          this._cat.setAccessory(slot, key, ACCESSORY_TEXTURES[key]);
        }
      }
    } catch (e) {
      console.warn('Aksesuar yukleme hatasi:', e);
    }
  }

  // ── HASTALIK SİSTEMİ ────────────────────────────────────────────
  _checkSickness() {
    if (this._dead || this._sleeping || this._isSick || this._immunity > 0) return;

    // Kirli tuvalet (>=4) + düşük temizlik (<25) → hastalanma sayacı artar
    if (this._litterDirt >= 4 && this._stats.cleanliness < 25) {
      this._sickTimer += 30; // 30 sn ekle (her 30 sn'de bir çağrılıyor)
    } else {
      this._sickTimer = Math.max(0, this._sickTimer - 10);
    }

    // 3 dakika (180 sn) kirli ortamda kaldıysa hasta ol
    if (this._sickTimer >= 180) {
      this._becomeSick();
    }
  }

  _becomeSick() {
    this._isSick = true;
    this._sickTimer = 0;
    this._cat.setState('sick');
    this._ui.showMessage(t('msg.sick'), 3000);
    soundManager.playWarning();
    this._ui.setSick(true);
    this._save();
  }

  _giveMedicine() {
    if (!this._isSick) {
      this._ui.showMessage(t('msg.notSick'), 1500);
      return;
    }
    // İyileşme animasyonu
    this._lockAction(2000);
    this._ui.showMessage(t('msg.takingMedicine'), 2000);

    // Küçük parlama efekti
    this.time.delayedCall(500, () => {
      const flash = this.add.rectangle(this._cat.x, this._cat.y - 50, 60, 60, 0x2a9d8f, 0.5)
        .setDepth(500);
      this.tweens.add({
        targets: flash, scale: 3, alpha: 0, duration: 600,
        onComplete: () => flash.destroy(),
      });

      this._isSick = false;
      this._sickTimer = 0;
      this._immunity = 600; // 10 dakika bağışıklık (600 sn)
      this._applyGain({ hunger: 20, happiness: 20, energy: 15, cleanliness: 20 });
      this._cat.setState('happy');
      this._happyUntil = Date.now() + 2000;
      this._ui.showMessage(t('msg.healed'), 2500);
      soundManager.playScore();
      this._ui.setSick(false);
      this._save();
    });
  }

  // ── ZİYARETÇİ KEDİ ───────────────────────────────────────────────
  _checkVisitorCat() {
    if (this._dead || this._sleeping || this._visitorCat) return;
    if (Date.now() - this._lastVisitorTime < 5 * 60 * 1000) return; // min 5 dk arayla

    // Tüm statlar > 70 olunca %30 ihtimalle ziyaretçi kedi gelir
    const s = this._stats;
    if (s.hunger > 70 && s.happiness > 70 && s.energy > 50 && s.cleanliness > 50) {
      if (Phaser.Math.Between(0, 9) < 3) {
        this._spawnVisitorCat();
      }
    }
  }

  _spawnVisitorCat() {
    this._lastVisitorTime = Date.now();

    // Oyuncunun kedisinden farklı rastgele renk seç
    const { COLOR_PALETTES } = window._colorPalettes || {};
    const allColors = ['orange','gray','black','white','brown','tabby','pink','blue'];
    const availColors = allColors.filter(c => c !== this._catColor);
    const visitorColor = availColors[Phaser.Math.Between(0, availColors.length - 1)];

    // Ziyaretçi kedi sprite — sol kapıdan giriş
    const startX = -50;
    const targetX = Phaser.Math.Between(110, 300);
    const catY = Phaser.Math.Between(CAT_BOUNDS.minY + 5, CAT_BOUNDS.maxY - 15);

    const visitor = this.add.sprite(startX, catY, 'cat_sheet', 0)
      .setScale(2.5)
      .setOrigin(0.5, 1)
      .setDepth(catY)
      .setTint(0xffccaa) // hafif tint ile farklı kedi hissi
      .setInteractive({ useHandCursor: true });

    this._visitorCat = visitor;

    // Animasyon
    if (!this.anims.exists('visitor_idle')) {
      this.anims.create({
        key: 'visitor_idle',
        frames: [{ key: 'cat_sheet', frame: 0 }, { key: 'cat_sheet', frame: 1 }],
        frameRate: 2, repeat: -1,
      });
    }
    visitor.play('visitor_idle');

    this._ui.showMessage(t('msg.visitor'), 2500);

    // Odaya yürü
    this.tweens.add({
      targets: visitor,
      x: targetX,
      duration: Math.abs(targetX - startX) * 8,
      ease: 'Linear',
    });

    // Tıklama — sev
    visitor.on('pointerdown', () => {
      if (!visitor.active) return;
      soundManager.playPurr();
      this._applyGain({ happiness: 15 });
      this._ui.showMessage(t('msg.visitorLoved'), 1500);

      // Kalp efekti
      for (let i = 0; i < 4; i++) {
        const heart = this.add.image(
          visitor.x + Phaser.Math.Between(-20, 20),
          visitor.y - 60,
          'heart'
        ).setScale(2).setDepth(500);
        this.tweens.add({
          targets: heart, y: heart.y - 40, alpha: 0, duration: 700,
          onComplete: () => heart.destroy(),
        });
      }
    });

    // 12-15 sn sonra gider
    const stayTime = Phaser.Math.Between(12000, 15000);
    this.time.delayedCall(stayTime, () => {
      if (!visitor.active) return;
      visitor.setFlipX(true);
      this.tweens.add({
        targets: visitor,
        x: -60,
        duration: 2000,
        ease: 'Linear',
        onComplete: () => {
          visitor.destroy();
          this._visitorCat = null;
        },
      });
    });
  }

  // ── BÜYÜME SİSTEMİ ──────────────────────────────────────────────
  _checkGrowth() {
    // Zaten yetişkinse kontrol etme, timer'ı kaldır
    if (this._currentAgeStage === 'adult') {
      if (this._growthTimer) {
        this._growthTimer.remove();
        this._growthTimer = null;
      }
      return;
    }

    const diffDays = Math.floor((Date.now() - new Date(this._birthDate)) / (1000*60*60*24));
    const newStage = diffDays <= 2 ? 'kitten' : diffDays <= 6 ? 'young' : 'adult';

    if (newStage !== this._currentAgeStage) {
      const oldStage = this._currentAgeStage;
      this._currentAgeStage = newStage;

      // Sprite sheet'i yeni yaş aşamasıyla yeniden üret
      generateCatSheet(this, this._catColor, newStage);

      // Kedi sprite'ı güncelle
      this._cat.setAgeStage(newStage);

      // Kutlama!
      this._celebrateGrowth(newStage);
    }
  }

  _celebrateGrowth(stage) {
    this._ui.setStage(stage);

    // Ses
    soundManager.playGrowth();

    // Mesaj
    this._ui.showMessage(t('msg.grew', { stage: t(`stage.${stage}.an`) }), 4000);

    // Happy state (2 sn koruma)
    this._happyUntil = Date.now() + 3000;
    this._cat.setState('happy');

    // Yıldız efektleri (kedinin etrafında)
    for (let i = 0; i < 10; i++) {
      this.time.delayedCall(i * 100, () => {
        const sx = this._cat.x + Phaser.Math.Between(-40, 40);
        const sy = this._cat.y - Phaser.Math.Between(20, 80);
        const star = this.add.image(sx, sy, 'star').setScale(3).setTint(0xffd166).setDepth(500);
        this.tweens.add({
          targets: star,
          y: star.y - 30,
          alpha: 0,
          scale: 5,
          duration: 800,
          ease: 'Power1',
          onComplete: () => star.destroy(),
        });
      });
    }

    // Ekran hafif beyaz flash
    const flash = this.add.rectangle(ROOM.x + ROOM.w / 2, ROOM.y + ROOM.h / 2, ROOM.w, ROOM.h, 0xffffff, 0.4).setDepth(499);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 600,
      onComplete: () => flash.destroy(),
    });
  }

  // ── KİMLİK KARTI ────────────────────────────────────────────────
  _showIdCard() {
    // Zaten açıksa tekrar açma
    if (this.scene.isActive('IdCardScene')) return;

    this.scene.launch('IdCardScene', {
      catName: this._catName,
      catColor: this._catColor,
      birthDate: this._birthDate,
      ageStage: this._currentAgeStage,
      totalFeeds: this._totalFeeds,
      totalPets: this._totalPets,
      totalGames: this._totalGames,
      totalBaths: this._totalBaths,
      totalCleans: this._totalCleans,
    });
  }

  // ── TUVALET SİSTEMİ ──────────────────────────────────────────────
  _createLitterBox() {
    this._litterSprite = this.add.image(LITTER.x, LITTER.y, 'litter_clean')
      .setScale(2.5)
      .setInteractive({ useHandCursor: true })
      .setDepth(LITTER.y);

    this._litterSprite.on('pointerdown', () => this._cleanLitterBox());
    this._litterSprite.on('pointerover', () => this._litterSprite.setTint(0xddddff));
    this._litterSprite.on('pointerout',  () => this._litterSprite.clearTint());

    // Mevcut kirlliği uygula (save'den yüklenen)
    this._updateLitterVisual();

    // Tuvalet ihtiyacı timer'ı başlat
    this._scheduleToiletNeed();
  }

  _scheduleToiletNeed() {
    const delay = Phaser.Math.Between(120000, 180000); // 2-3 dakika
    this._toiletTimer = this.time.delayedCall(delay, () => {
      if (!this._sleeping && !this._dead && !this._catInToilet) {
        this._catNeedToilet();
      }
      this._scheduleToiletNeed(); // tekrar planla
    });
  }

  _catNeedToilet() {
    if (this._catInToilet) return;

    if (this._litterDirt >= 4) {
      // Tuvalet çok kirli, kedi gitmek istemiyor
      this._ui.showMessage(t('msg.litterFilthy'), 2500);
      soundManager.playWarning();
      return;
    }

    this._catInToilet = true;
    this._cat.setBusy(true);
    this._ui.showMessage(t('msg.goingToilet'), 1500);

    // Kedi tuvalete yürüsün
    this._cat.walkTo(LITTER.x, LITTER.y, () => this._catUseToilet());
  }

  _catUseToilet() {
    if (!this._catInToilet) return;

    // Yaş aşamasına göre dinamik scale
    const normalScale = { kitten: 2.0, young: 2.5, adult: 3.0 }[this._currentAgeStage] || 3.0;

    // Kedi küçülür (tuvalete girdi hissi)
    this.tweens.add({
      targets: this._cat.sprite,
      scaleX: normalScale * 0.5,
      scaleY: normalScale * 0.5,
      alpha: 0.4,
      duration: 300,
    });

    // 2.5 sn bekle
    this.time.delayedCall(2500, () => {
      // Normal boyuta dön
      this.tweens.add({
        targets: this._cat.sprite,
        scaleX: normalScale,
        scaleY: normalScale,
        alpha: 1,
        duration: 300,
      });

      // Temizlik düş + kirllik art
      this._applyGain({ cleanliness: -20 });
      this._litterDirt = Math.min(5, this._litterDirt + 1);
      this._updateLitterVisual();
      this._catInToilet = false;
      this._cat.setBusy(false);
      this._ui.showMessage(t('msg.usedToilet'), 2000);
      this._save();
    });
  }

  _cleanLitterBox() {
    this._uiTriggered = true;
    if (this._litterDirt === 0) {
      this._ui.showMessage(t('msg.litterClean'), 1500);
      return;
    }
    this._litterDirt = 0;
    this._updateLitterVisual();
    this._totalCleans++;
    soundManager.playBath();
    this._ui.showMessage(t('msg.litterCleaned'), 2000);
    this._save();

    // Kediler temiz tuvaleti hemen kullanmaya bayılır!
    this.time.delayedCall(5000, () => {
      if (!this._sleeping && !this._dead && !this._catInToilet) {
        this._ui.showMessage(t('msg.litterFresh'), 1800);
        this.time.delayedCall(2000, () => {
          if (!this._sleeping && !this._dead && !this._catInToilet) {
            this._catNeedToilet();
          }
        });
      }
    });
  }

  _updateLitterVisual() {
    // Tuvalet texture güncelle
    if (this._litterDirt <= 1) {
      this._litterSprite.setTexture('litter_clean');
    } else if (this._litterDirt <= 3) {
      this._litterSprite.setTexture('litter_dirty');
    } else {
      this._litterSprite.setTexture('litter_filthy');
    }

    // Mevcut kakaları temizle
    this._poopSprites.forEach(p => p.destroy());
    this._poopSprites = [];

    // Kirliliğe göre kaka sprite'ları ekle
    const poopPositions = [
      { x: LITTER.x, y: LITTER.y - 20 },
      { x: LITTER.x - 18, y: LITTER.y + 5 },
      { x: LITTER.x + 22, y: LITTER.y - 2 },
    ];

    const poopCount = this._litterDirt <= 1 ? 0 :
                      this._litterDirt === 2 ? 1 :
                      this._litterDirt === 3 ? 2 : 3;

    for (let i = 0; i < poopCount; i++) {
      const pos = poopPositions[i];
      const poop = this.add.image(pos.x, pos.y, 'poop')
        .setScale(2)
        .setDepth(pos.y);
      this._poopSprites.push(poop);
    }
  }

  // ── RÜYA SİSTEMİ ────────────────────────────────────────────────
  _showDreamButton() {
    if (!this._sleeping || this._dreamBtn) return;

    this._dreamBtn = this.add.text(this._cat.x, this._cat.y - 110, t('dream.button'), {
      fontFamily: FONT, fontSize: '12px', color: '#ffd166',
      backgroundColor: 'rgba(30,20,50,0.85)', padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(900);

    // Pulse animasyonu
    this.tweens.add({
      targets: this._dreamBtn,
      scaleX: 1.08,
      scaleY: 1.08,
      alpha: 0.7,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this._dreamBtn.on('pointerover', () => this._dreamBtn.setStyle({ color: '#ffffff' }));
    this._dreamBtn.on('pointerout',  () => this._dreamBtn.setStyle({ color: '#ffd166' }));
    this._dreamBtn.on('pointerdown', () => this._startDream());
  }

  _hideDreamButton() {
    if (this._dreamBtn) {
      this.tweens.killTweensOf(this._dreamBtn);
      this._dreamBtn.destroy();
      this._dreamBtn = null;
    }
  }

  _startDream() {
    this._hideDreamButton();
    soundManager.playClick();
    this.scene.launch('DreamMiniGame', {
      onComplete: (energyBonus) => this._onDreamComplete(energyBonus),
    });
  }

  _onDreamComplete(energyBonus) {
    this._applyGain({ energy: energyBonus });
    this._ui.update(this._stats);
    this._ui.showMessage(t('msg.dreamDone', { n: energyBonus }), 2500);
    this._save();

    // Enerji dolunca otomatik uyan
    if (this._stats.energy >= 100) {
      this._wakeUp(true);
      return;
    }

    // Hâlâ uyuyorsa 3 sn sonra tekrar rüya butonu göster
    this._dreamBtnTimer = this.time.delayedCall(3000, () => {
      if (this._sleeping) this._showDreamButton();
    });
  }

  // ── YARDIMCILAR ─────────────────────────────────────────────────
  _applyGain(gains) {
    for (const [key, val] of Object.entries(gains)) {
      if (this._stats[key] !== undefined) {
        this._stats[key] = Math.max(0, Math.min(100, this._stats[key] + val));
      }
    }
    this._ui.update(this._stats);
  }

  _applyOfflineDecay() {
    try {
    if (!this._lastActiveTime) return;
    const elapsed = (Date.now() - this._lastActiveTime) / 1000;
    this._lastActiveTime = null;

    if (elapsed < 5) return; // 5 saniyeden az ise hesaplama yapma

    if (!this._sleeping) {
      for (const key of Object.keys(DECAY)) {
        this._stats[key] = Math.max(0, this._stats[key] - elapsed * DECAY[key]);
      }
      // Fun düşükse happiness ekstra azalır
      if (this._stats.fun < 20) {
        this._stats.happiness = Math.max(0, this._stats.happiness - elapsed * DECAY.happiness * 0.5);
      }
      // Kirli tuvalet cezası
      if (this._litterDirt >= 4) {
        this._stats.cleanliness = Math.max(0, this._stats.cleanliness - elapsed * 0.03);
      }
    } else {
      // Uyuyorduysa enerji kazan (maks 30)
      const energyGain = Math.min(30, elapsed * GAIN.sleep_per_tick.energy);
      this._stats.energy = Math.min(100, this._stats.energy + energyGain);
      this._stats.happiness   = Math.max(0, this._stats.happiness   - elapsed * 0.005);
      this._stats.cleanliness = Math.max(0, this._stats.cleanliness - elapsed * 0.003);
      this._stats.fun         = Math.max(0, this._stats.fun         - elapsed * DECAY.fun);
    }

    this._ui.update(this._stats);
    this._evaluateCatState();
    this._save();

    // Bildirim
    const mins = Math.floor(elapsed / 60);
    if (mins >= 1) {
      this._ui.showMessage(t('msg.away', { n: mins }), 2500);
    }
    } catch (e) {
      console.warn('Offline decay hatasi:', e);
    }
  }

  _setButtonsEnabled(enabled) {
    ['btn-feed','btn-pet','btn-play','btn-sleep','btn-bath','btn-wake'].forEach(id => {
      this._ui.setButtonEnabled(id, enabled);
    });
  }

  _lockAction(ms) {
    this._actionLocked = true;
    this.time.delayedCall(ms, () => { this._actionLocked = false; });
  }

  _resetGame() {
    this._resetting = true;
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem('kedi_bgm_muted');
    localStorage.removeItem('kedi_sfx_muted');
    localStorage.removeItem('kedi_settings');
    soundManager.stopBGM();
    location.reload();
  }

  _onRenamed(name) {
    this._catName = name;
    this._ui.setName(name);
    this._save();
  }

  // ── KAYIT / YÜKLEME ─────────────────────────────────────────────
  _save() {
    if (this._resetting) return;
    const data = {
      stats: this._stats,
      sleeping: this._sleeping,
      savedAt: Date.now(),
      catName: this._catName,
      catColor: this._catColor,
      litterDirt: this._litterDirt,
      birthDate: this._birthDate,
      totalFeeds: this._totalFeeds,
      totalPets: this._totalPets,
      totalGames: this._totalGames,
      totalBaths: this._totalBaths,
      totalCleans: this._totalCleans,
      accessories: this._cat ? this._cat.getAccessoryKeys() : { head: null, neck: null, eyes: null },
      isSick: this._isSick,
      sickTimer: this._sickTimer,
      immunity: this._immunity,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  _loadStats() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return this._defaultStats();
      const data = JSON.parse(raw);

      // Çevrimdışı geçen zamanı hesapla
      const elapsed = (Date.now() - (data.savedAt || Date.now())) / 1000;
      const s = data.stats || this._defaultStats();

      // Eski save uyumluluğu — fun yoksa default ver
      if (s.fun === undefined) s.fun = 80;

      if (!data.sleeping) {
        // Uyumuyordu, zamanla azalt
        s.hunger      = Math.max(0, s.hunger      - elapsed * DECAY.hunger);
        s.happiness   = Math.max(0, s.happiness   - elapsed * DECAY.happiness);
        s.energy      = Math.max(0, s.energy      - elapsed * DECAY.energy);
        s.cleanliness = Math.max(0, s.cleanliness - elapsed * DECAY.cleanliness);
        s.fun         = Math.max(0, s.fun         - elapsed * DECAY.fun);
      } else {
        // Uyuyordu — enerji kazan (maks 30 puan çevrimdışı artış)
        const energyGain = Math.min(30, elapsed * GAIN.sleep_per_tick.energy);
        s.energy = Math.min(100, s.energy + energyGain);
        // Uyurken de happiness, cleanliness ve fun hafif azalır
        s.happiness   = Math.max(0, s.happiness   - elapsed * 0.005);
        s.cleanliness = Math.max(0, s.cleanliness - elapsed * 0.003);
        s.fun         = Math.max(0, (s.fun || 80) - elapsed * DECAY.fun);
      }
      return s;
    } catch (e) {
      return this._defaultStats();
    }
  }

  _defaultStats() {
    return { hunger: 80, happiness: 80, energy: 80, cleanliness: 80, fun: 80 };
  }

  _loadRaw() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }
}
