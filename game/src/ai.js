// KITEFALL — rival brain. The rival plans its next move BEFORE the player
// acts and shows that intent as a badge, so every rival is readable and
// counterable: block the lane, raise a taller kite, or bait the cut.
import { LANES } from './config.js';
import { effectiveHeight, wouldCut, ladderOf } from './rules.js';

// Score one candidate rival play. Higher is better for the rival.
function rateMove(state, card, lane) {
  const eff = effectiveHeight(state, card, lane, 'rival');
  const mine = state.lanes[lane].you;
  const own = state.lanes[lane].rival;
  let score = eff * 0.6 - card.height * 0.25; // prefer wind help, save tall kites
  if (wouldCut(state, card, lane, 'rival')) score += 14; // a cut is +5 and clears the lane
  if (mine) {
    const foeEff = effectiveHeight(state, mine, lane, 'you');
    score += (eff - foeEff) * 1.4; // contest lanes it can win
    if (eff === foeEff) score -= 1;
  } else {
    score += 2.5 + Math.max(0, eff - 6) * 0.4; // claiming empty sky scores at gust end
  }
  if (own) score -= 3; // replacing its own kite wastes the old one
  // Ladder weaving: same suit as its other lanes, ascending toward HIGH.
  const trial = state.lanes.map((l, i) => (i === lane ? { ...l, rival: card } : l));
  if (ladderOf(trial, 'rival')) score += 11;
  else {
    const suits = trial.map((l) => l.rival?.suit).filter((s) => s !== undefined);
    if (suits.filter((s) => s === card.suit).length >= 2) score += 2;
  }
  // Block the player's ladder: covering their suit run with a taller kite.
  const playerSuits = state.lanes.map((l) => l.you?.suit);
  if (mine && playerSuits.filter((s) => s === mine.suit).length >= 2 && eff > effectiveHeight(state, mine, lane, 'you')) score += 4;
  return score;
}

// Plan the rival's next move. Skill is the chance it takes the best move;
// weaker rivals wander among their top few, which the intent badge reveals.
export function planRivalMove(state, rival) {
  const options = [];
  state.rivalHand.forEach((card, handIndex) => {
    for (let lane = 0; lane < 3; lane++) options.push({ handIndex, lane, card, score: rateMove(state, card, lane) });
  });
  if (options.length === 0) return null;
  options.sort((a, b) => b.score - a.score);
  if (state.rng() < rival.skill) return options[0];
  const pool = options.slice(0, Math.min(6, options.length));
  return pool[Math.floor(state.rng() * pool.length)];
}

// The public intent badge: honest about the planned lane and threat.
export function intentText(state, plan) {
  if (!plan) return 'watching the wind…';
  const laneName = LANES[plan.lane].name;
  if (wouldCut(state, plan.card, plan.lane, 'rival')) return `⚠ holds a CUT aimed at ${laneName}!`;
  const trial = state.lanes.map((l, i) => (i === plan.lane ? { ...l, rival: plan.card } : l));
  if (ladderOf(trial, 'rival')) return `🪜 chasing a LADDER through ${laneName}`;
  if (state.lanes[plan.lane].you) return `aims to contest ${laneName}`;
  return `aims for open sky in ${laneName}`;
}
