const CLASSIC = { body: '#e4d8c0', shade: '#bfae98', light: '#f4ecdb', trim: '#7f9a95', inside: '#cdbda4' };

export const CUPS = [
  { id: 'classic', shape: 'classic', price: 0, colors: CLASSIC },
  {
    id: 'blossom',
    shape: 'classic',
    price: 60,
    colors: { body: '#d99aa0', shade: '#b8737e', light: '#ecc0c2', trim: '#f4ecdb', inside: '#c9929a' },
  },
  {
    id: 'mug',
    shape: 'mug',
    price: 80,
    colors: { body: '#6f86a6', shade: '#546886', light: '#93a8c4', trim: '#e8dcc2', inside: '#4c5d78' },
  },
  {
    id: 'tulip',
    shape: 'tulip',
    price: 120,
    narrow: 2,
    colors: { body: 'rgba(214,232,236,0.3)', shade: '#b8737e', light: '#eef7f8', trim: '#d9ab55', inside: 'rgba(214,232,236,0.45)' },
  },
  {
    id: 'cat_mug',
    shape: 'cat',
    price: 150,
    colors: { body: '#e8d9bf', shade: '#c9b394', light: '#f6eedd', trim: '#d29363', inside: '#bfa98c' },
  },
];

export const DEFAULT_CUP = 'classic';

export const getCup = (id) => CUPS.find((cup) => cup.id === id) ?? CUPS[0];
