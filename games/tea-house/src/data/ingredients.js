export const INGREDIENTS = [
  { id: 'black_tea', type: 'base', color: '#8a4a2e', tags: { warm: 2, energizing: 2 }, price: 0 },
  { id: 'green_tea', type: 'base', color: '#a9b45c', tags: { warm: 1, fresh: 1, calm: 1 }, price: 0 },
  { id: 'rooibos', type: 'base', color: '#b25a32', tags: { warm: 2, sweet: 1, calm: 1 }, price: 60 },
  { id: 'white_tea', type: 'base', color: '#d8c98a', tags: { calm: 2, floral: 1, fresh: 1 }, price: 90 },
  { id: 'oolong', type: 'base', color: '#b9803f', tags: { warm: 1, floral: 1, energizing: 1, creamy: 1 }, price: 120 },
  { id: 'matcha', type: 'base', color: '#87a84c', tags: { energizing: 3, creamy: 1, fresh: 1 }, price: 160 },
  { id: 'mint', type: 'aroma', color: '#7fb67a', tint: 0.18, tags: { fresh: 3, energizing: 1 }, garnish: 'mint', price: 0 },
  { id: 'lemon', type: 'aroma', color: '#e6cf6a', tint: 0.3, tags: { fresh: 2, energizing: 1, fruity: 1 }, garnish: 'lemon', price: 0 },
  { id: 'cinnamon', type: 'aroma', color: '#9a5230', tint: 0.25, tags: { warm: 2, spicy: 3 }, garnish: 'cinnamon', price: 0 },
  { id: 'chamomile', type: 'aroma', color: '#d9b455', tint: 0.25, tags: { calm: 3, floral: 2 }, garnish: 'chamomile', price: 0 },
  { id: 'lavender', type: 'aroma', color: '#a58fc0', tint: 0.2, tags: { calm: 2, floral: 3 }, garnish: 'lavender', price: 30 },
  { id: 'ginger', type: 'aroma', color: '#d9ad62', tint: 0.2, tags: { spicy: 2, warm: 2, energizing: 1 }, garnish: 'ginger', price: 50 },
  { id: 'apple', type: 'aroma', color: '#d9885a', tint: 0.22, tags: { fruity: 3, sweet: 1, fresh: 1 }, garnish: 'apple', price: 60 },
  { id: 'rose', type: 'aroma', color: '#d9808f', tint: 0.3, tags: { floral: 3, sweet: 1 }, garnish: 'rose', price: 80 },
  { id: 'jasmine', type: 'aroma', color: '#e8dfa8', tint: 0.2, tags: { floral: 3, calm: 1, fresh: 1 }, garnish: 'jasmine', price: 90 },
  { id: 'honey', type: 'extra', color: '#d99a35', tint: 0.3, tags: { sweet: 3, creamy: 1 }, garnish: 'honey', price: 0 },
  { id: 'milk', type: 'extra', color: '#eadfca', tint: 0.55, tags: { creamy: 3, sweet: 1 }, garnish: 'milk', price: 0 },
  { id: 'ice', type: 'extra', color: '#cfe4ee', tint: 0.15, tags: { fresh: 3 }, garnish: 'ice', price: 40 },
  { id: 'vanilla', type: 'extra', color: '#d8b878', tint: 0.18, tags: { sweet: 2, creamy: 2, warm: 1 }, garnish: 'vanilla', price: 100 },
  { id: 'cream', type: 'extra', color: '#f2e6cc', tint: 0.45, tags: { creamy: 3, warm: 1 }, garnish: 'cream', price: 120 },
];

export const SYNERGIES = [
  { pair: ['cinnamon', 'honey'], tags: { warm: 1 } },
  { pair: ['mint', 'lemon'], tags: { fresh: 1 } },
  { pair: ['chamomile', 'honey'], tags: { calm: 1 } },
  { pair: ['apple', 'cinnamon'], tags: { warm: 1 } },
  { pair: ['rose', 'vanilla'], tags: { sweet: 1 } },
  { pair: ['lavender', 'milk'], tags: { calm: 1 } },
];

export const TAGS = ['warm', 'fresh', 'sweet', 'calm', 'energizing', 'creamy', 'fruity', 'spicy', 'floral'];

export const getIngredient = (id) => INGREDIENTS.find((ingredient) => ingredient.id === id);
