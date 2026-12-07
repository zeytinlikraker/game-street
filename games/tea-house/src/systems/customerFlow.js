import { canSatisfy } from './scoring.js';

const pickOther = (items, previousId, random) => {
  const options = items.filter((item) => item.id !== previousId);
  const pool = options.length ? options : items;
  return pool[Math.floor(random() * pool.length)];
};

export function chooseVisit({ customers, requests, unlocked, previous, random = Math.random }) {
  const possible = requests.filter((request) => canSatisfy(request, unlocked));
  return {
    customerId: pickOther(customers, previous?.customerId, random).id,
    requestId: pickOther(possible, previous?.requestId, random).id,
  };
}

const NEXT = { arriving: 'waiting', waiting: 'drinking', drinking: 'reacting', reacting: 'leaving', leaving: null };

export const nextPhase = (phase) => NEXT[phase];
