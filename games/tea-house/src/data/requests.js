export const REQUESTS = [
  { id: 'warm_up', wants: { warm: 3, sweet: 2 }, avoid: [] },
  { id: 'refresh', wants: { fresh: 4 }, avoid: ['spicy'] },
  { id: 'unwind', wants: { calm: 3, creamy: 2 }, avoid: [] },
  { id: 'wake_up', wants: { energizing: 3 }, avoid: [] },
  { id: 'sweet_treat', wants: { sweet: 3, creamy: 2 }, avoid: [] },
  { id: 'garden', wants: { floral: 2, calm: 2 }, avoid: [] },
  { id: 'spice', wants: { spicy: 2, warm: 3 }, avoid: ['fresh'] },
  { id: 'orchard', wants: { fruity: 4, sweet: 2 }, avoid: [] },
  { id: 'bouquet', wants: { floral: 5 }, avoid: ['spicy'] },
];

export const getRequest = (id) => REQUESTS.find((request) => request.id === id);
