const CUP_SOUNDS = { added: 'plop', removed: 'tick', emptied: 'drain', served: 'clink' };

export function wireSounds(state, audio) {
  state.on('cup', ({ action }) => {
    if (CUP_SOUNDS[action]) audio.play(CUP_SOUNDS[action]);
  });
  state.on('visit', (visit) => {
    if (visit?.phase === 'arriving') audio.play('bell');
    if (visit?.phase === 'reacting') audio.play(visit.result.tier === 'perfect' ? 'delight' : 'tick');
  });
  state.on('hint', () => audio.play('tick'));
  state.on('shop', ({ action }) => audio.play(action === 'bought' ? 'buy' : 'tick'));
  state.on('coins', () => audio.play('coin'));
}
