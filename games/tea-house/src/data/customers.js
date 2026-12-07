export const CUSTOMERS = [
  { id: 'mira', skin: '#e8bd9a', hair: '#5a3a33', hairStyle: 'bob', coat: '#6f8a86', collar: '#d9c8a9', extra: null },
  { id: 'theo', skin: '#c9946f', hair: '#2f2630', hairStyle: 'short', coat: '#8a6a50', collar: '#a9806a', extra: 'glasses' },
  { id: 'june', skin: '#f0c9a8', hair: '#b8704a', hairStyle: 'long', coat: '#7b6a8e', collar: '#c9a45c', extra: 'scarf' },
  { id: 'otto', skin: '#e3b18e', hair: '#b9b2ae', hairStyle: 'bald', coat: '#586a52', collar: '#d9c8a9', extra: 'beard' },
  { id: 'nana', skin: '#a8745a', hair: '#cfc6c4', hairStyle: 'bun', coat: '#9a5f66', collar: '#e4d8c0', extra: 'glasses' },
  { id: 'sami', skin: '#8f6049', hair: '#241d24', hairStyle: 'curly', coat: '#4f6486', collar: '#c97f5c', extra: 'beanie' },
];

export const getCustomer = (id) => CUSTOMERS.find((customer) => customer.id === id);
