// KITEFALL — the duel rules: wind, effective height, cuts, ladders, scoring.
// One rule on the box: beat their kite by 3 to cut the string.
import { LANES, CUT_POINTS, LADDER_POINTS } from './config.js';

// Wind favours LOW or HIGH: that lane +2, the opposite lane -2, MID 0.
export function windBonus(state, lane, who) {
  if (lane === 1) return 0;
  const favoured = state.wind === lane;
  let bonus = favoured ? 2 : -2;
  if (favoured && who === 'you' && state.relics.includes('tailwind')) bonus = 3;
  return bonus;
}

export function effectiveHeight(state, card, lane, who) {
  return card.height + windBonus(state, lane, who);
}

export function cutThreshold(state, who) {
  return who === 'you' && state.relics.includes('razor') ? 2 : 3;
}

export function cutPoints(state, who) {
  return who === 'you' && state.relics.includes('secondgust') ? CUT_POINTS + 2 : CUT_POINTS;
}

// A ladder is one suit in strictly ascending heights across LOW -> MID -> HIGH.
export function ladderOf(lanes, who) {
  const cards = lanes.map((l) => l[who]);
  if (cards.some((c) => !c)) return null;
  if (!cards.every((c) => c.suit === cards[0].suit)) return null;
  if (!(cards[0].height < cards[1].height && cards[1].height < cards[2].height)) return null;
  return { suit: cards[0].suit, heights: cards.map((c) => c.height) };
}

export function ladderPoints(state, who) {
  return who === 'you' && state.relics.includes('ladderkite') ? LADDER_POINTS + 3 : LADDER_POINTS;
}

// Score a finished gust (after both flyers played 3 cards): each lane's
// higher effective height scores the
// difference; ties score nothing (unless Steady Hand). Ladders add on top.
// Returns a list of human-readable scoring lines for the banner/log.
export function scoreGust(state) {
  const lines = [];
  let youGain = 0;
  let rivalGain = 0;
  state.lanes.forEach((lane, i) => {
    const mine = lane.you;
    const theirs = lane.rival;
    if (mine && theirs) {
      const a = effectiveHeight(state, mine, i, 'you');
      const b = effectiveHeight(state, theirs, i, 'rival');
      if (a > b) { youGain += a - b; lines.push(`${LANES[i].name}: ${a} beats ${b}  +${a - b} you`); }
      else if (b > a) { rivalGain += b - a; lines.push(`${LANES[i].name}: ${b} beats ${a}  +${b - a} rival`); }
      else if (state.relics.includes('steady')) { youGain += 2; lines.push(`${LANES[i].name}: tied ${a}–${b}  +2 you (Steady Hand)`); }
      else lines.push(`${LANES[i].name}: tied ${a}–${b}, no points`);
    } else if (mine) {
      const a = Math.max(1, effectiveHeight(state, mine, i, 'you') - 4);
      youGain += a; lines.push(`${LANES[i].name}: unopposed kite  +${a} you`);
    } else if (theirs) {
      const b = Math.max(1, effectiveHeight(state, theirs, i, 'rival') - 4);
      rivalGain += b; lines.push(`${LANES[i].name}: unopposed kite  +${b} rival`);
    }
  });
  const myLadder = ladderOf(state.lanes, 'you');
  if (myLadder) { const p = ladderPoints(state, 'you'); youGain += p; lines.push(`LADDER ${myLadder.heights.join('<')}  +${p} you`); }
  const rivalLadder = ladderOf(state.lanes, 'rival');
  if (rivalLadder) { const p = ladderPoints(state, 'rival'); rivalGain += p; lines.push(`Rival LADDER ${rivalLadder.heights.join('<')}  +${p} rival`); }
  return { youGain, rivalGain, lines, myLadder, rivalLadder };
}

// Would playing `card` into `lane` cut the opponent kite already there?
export function wouldCut(state, card, lane, who) {
  const foe = who === 'you' ? 'rival' : 'you';
  const target = state.lanes[lane][foe];
  if (!target) return false;
  return effectiveHeight(state, card, lane, who) - effectiveHeight(state, target, lane, foe) >= cutThreshold(state, who);
}
