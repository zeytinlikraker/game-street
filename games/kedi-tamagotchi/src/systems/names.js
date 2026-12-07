export const CAT_NAMES = {
  tr: [
    'Mısır', 'Pamuk', 'Boncuk', 'Minnoş', 'Tekir',
    'Paşa', 'Şeker', 'Tarçın', 'Bulut', 'Fındık',
    'Karamel', 'Ponçik', 'Duman', 'Zeytin', 'Limon',
    'Çakıl', 'Patik', 'Pati', 'Ponpon', 'Safran',
  ],
  en: [
    'Corny', 'Cotton', 'Beads', 'Muffin', 'Tiger',
    'Pasha', 'Sugar', 'Cinnamon', 'Cloud', 'Hazel',
    'Caramel', 'Pudding', 'Smoky', 'Olive', 'Lemon',
    'Pebble', 'Paws', 'Patch', 'Pom', 'Saffron',
  ],
};

export const NAME_LIMIT = 12;

export function namesFor(lang) {
  return CAT_NAMES[lang] ?? CAT_NAMES.en;
}

export function stepIndex(index, step, length) {
  return (((index + step) % length) + length) % length;
}
