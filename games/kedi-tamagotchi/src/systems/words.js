export const WORDS = {
  tr: [
    { word: 'MAMA', hint: 'Kedinin yiyeceği' },
    { word: 'PATİ', hint: 'Kedinin ayağı' },
    { word: 'KEDİ', hint: 'Bu oyundaki hayvan' },
    { word: 'UYKU', hint: 'Kedinin en sevdiği aktivite' },
    { word: 'OYUN', hint: 'Kedi bununla eğlenir' },
    { word: 'MİYAV', hint: 'Kedinin sesi' },
    { word: 'BALIK', hint: 'Kedinin en sevdiği yemek' },
    { word: 'YUMAK', hint: 'Kedinin oyuncağı' },
    { word: 'KULAK', hint: 'Kedinin duyma organı' },
    { word: 'ŞEKER', hint: 'Tatlı bir şey' },
    { word: 'TEKİR', hint: 'Bir kedi türü' },
    { word: 'PAMUK', hint: 'Yumuşak ve beyaz' },
    { word: 'DUMAN', hint: 'Gri renkte' },
    { word: 'BULUT', hint: 'Gökyüzündeki beyaz' },
    { word: 'PENÇE', hint: 'Kedinin tırnakları' },
    { word: 'FINDIK', hint: 'Küçük ve kahverengi' },
    { word: 'KUYRUK', hint: 'Kedinin arkasındaki' },
  ],
  en: [
    { word: 'MILK', hint: 'Cats love to lap this up' },
    { word: 'PAWS', hint: 'What a cat walks on' },
    { word: 'CATS', hint: 'Animals in this game' },
    { word: 'NAPS', hint: 'Short sleeps' },
    { word: 'PLAY', hint: 'Cats have fun doing this' },
    { word: 'MEOW', hint: 'The sound a cat makes' },
    { word: 'FISH', hint: 'A cat\'s favorite meal' },
    { word: 'YARN', hint: 'A cat\'s toy' },
    { word: 'PURRS', hint: 'A happy rumble' },
    { word: 'KITTY', hint: 'A young cat' },
    { word: 'TABBY', hint: 'A striped kind of cat' },
    { word: 'FUZZY', hint: 'Soft and fluffy' },
    { word: 'CLAWS', hint: 'Sharp little nails' },
    { word: 'MOUSE', hint: 'A cat likes to chase it' },
    { word: 'KITTEN', hint: 'A baby cat' },
    { word: 'BASKET', hint: 'A cozy place to nap' },
    { word: 'WHISKERS', hint: 'Long hairs on the face' },
    { word: 'SLEEPER', hint: 'A cat does this a lot' },
  ],
};

export function wordsFor(lang) {
  return WORDS[lang] ?? WORDS.en;
}

export function wordPool(words, round) {
  if (round <= 2) return words.filter((w) => w.word.length <= 4);
  if (round <= 4) return words.filter((w) => w.word.length === 5);
  return words.filter((w) => w.word.length >= 6);
}
