// KITEFALL — seeded RNG and deck building. Every shuffle flows through
// the seeded generator so ?seed= and ?shot= states are deterministic.
import { SUITS, CARD_NAMES } from './config.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

let uid = 1;
export function makeCard(suitIndex, height) {
  const suit = SUITS[suitIndex];
  return {
    uid: uid++,
    suit: suitIndex,
    height,
    name: `${CARD_NAMES[suit.id][height - 1]} ${suit.short === 'ORB' ? 'Orb' : suit.short[0] + suit.short.slice(1).toLowerCase()}`,
  };
}

// The base 36-card kite deck: 4 suits x heights 1-9, plus any cards the
// player drafted between festivals (extraCards) so the deck grows with the run.
export function buildDeck(rng, extraCards = [], bias = 0) {
  const cards = [];
  for (let s = 0; s < 4; s++) for (let h = 1; h <= 9; h++) cards.push(makeCard(s, h));
  for (const c of extraCards) cards.push(makeCard(c.suit, c.height));
  // A biased rival deck trades its shortest kites for second copies of tall ones.
  for (let i = 0; i < bias; i++) {
    const low = cards.findIndex((c) => c.height === 1 + i);
    if (low >= 0) cards[low] = makeCard(cards[low].suit, 8);
  }
  return shuffle(rng, cards);
}

export function drawCards(state, who, count) {
  const deck = who === 'you' ? state.deck : state.rivalDeck;
  const hand = who === 'you' ? state.hand : state.rivalHand;
  for (let i = 0; i < count; i++) {
    if (deck.length === 0) {
      // Reshuffle the discard pile so a festival can never soft-lock.
      const pile = who === 'you' ? state.discard : state.rivalDiscard;
      if (pile.length === 0) break;
      deck.push(...shuffle(state.rng, pile.splice(0)));
    }
    hand.push(deck.pop());
  }
}
