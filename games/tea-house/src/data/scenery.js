export const SCENERY = {
  morning: {
    skyTop: '#7f9cc0', skyMid: '#a9b8cc', skyLow: '#e0c4b0', skyGlow: '#f0cfa0',
    farRoof: '#8c8ea8', nearRoof: '#665f7c', edge: '#4a4660',
    street: '#5a5870', streetShine: '#757289', cityWindowOff: '#7a7288',
    lampLight: '#cdb98f', lampReflection: '#7f7580', rain: '#8a96b4',
    body: 'sun', stars: false,
    lit: (i) => i % 4 === 0, lightAlpha: 0.6, blink: false, glow: 0.3,
  },
  day: {
    skyTop: '#8e9fb8', skyMid: '#a5b3c6', skyLow: '#bcc7d3', skyGlow: '#cfd5da',
    farRoof: '#8d9bb4', nearRoof: '#6f7894', edge: '#4d5368',
    street: '#6b7080', streetShine: '#8a8f9c', cityWindowOff: '#8f9bb0',
    lampLight: '#b9b2a0', lampReflection: '#858a96', rain: '#6f7f9c',
    body: null, stars: false,
    lit: () => false, lightAlpha: 0, blink: false, glow: 0,
  },
  evening: {
    skyTop: '#2f3454', skyMid: '#4a4568', skyLow: '#755a70', skyGlow: '#a8746c',
    farRoof: '#4b4260', nearRoof: '#352f48', edge: '#211d2c',
    street: '#2b2a3d', streetShine: '#46435c', cityWindowOff: '#574a63',
    lampLight: '#ecc47e', lampReflection: '#6f5f5c', rain: '#9aa8c8',
    body: null, stars: false,
    lit: (i) => i % 3 !== 0, lightAlpha: 0.85, blink: true, glow: 1,
  },
  night: {
    skyTop: '#0d0f20', skyMid: '#161a33', skyLow: '#232846', skyGlow: '#33355a',
    farRoof: '#262440', nearRoof: '#1a182c', edge: '#0f0d18',
    street: '#16162a', streetShine: '#2c2c48', cityWindowOff: '#2e2a45',
    lampLight: '#f2cd86', lampReflection: '#7a6a5e', rain: '#8d9bc0',
    body: 'moon', stars: true,
    lit: () => true, lightAlpha: 0.95, blink: true, glow: 1.8,
  },
};
