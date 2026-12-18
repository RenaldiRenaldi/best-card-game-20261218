// KITEFALL — game state and flow: campaign of 5 festivals, gust turns,
// cuts, scoring, draft + relics, results ledger. Rendering lives in
// render.js, rules in rules.js, the rival brain in ai.js.
import { RIVALS, RELICS, LANES, TARGET, PLAYS_PER_GUST } from './config.js';
import { makeRng, buildDeck, drawCards, shuffle } from './deck.js';
import { effectiveHeight, wouldCut, cutPoints, scoreGust, ladderOf } from './rules.js';
import { planRivalMove, intentText } from './ai.js';
import { render } from './render.js';
import { attachInput, fitStage } from './input.js';
import { applyShot } from './shots.js';
import { sfx, setMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261218) >>> 0;
const stage = document.getElementById('stage');

const state = {
  rng: makeRng(seed),
  screen: 'title',
  festival: 0,
  score: 0, rivalScore: 0, gust: 1, playsMade: 0,
  wind: 2, phase: 'play', selected: null,
  lanes: [{ you: null, rival: null }, { you: null, rival: null }, { you: null, rival: null }],
  hand: [], rivalHand: [], deck: [], rivalDeck: [], discard: [], rivalDiscard: [],
  plan: null, intent: 'watching the wind…',
  message: '', banner: null, popups: [], falling: null, confetti: false,
  relics: [], extraCards: [], ledger: [],
  draftCards: [], draftRelics: [], draftPick: null, relicPick: null,
  festivalWon: false, campaignWon: false, bestWin: null, worstLoss: null,
  showHowto: false, muted: false, freeze: false, token: 0,
};

function draw() { stage.innerHTML = render(state); }
function later(ms, fn) {
  if (state.freeze) return;
  const token = state.token;
  setTimeout(() => { if (state.token === token) fn(); }, ms);
}
function showBanner(kind, title, sub, ms = 1500) {
  state.banner = { kind, title, sub };
  later(ms, () => { state.banner = null; draw(); });
}
function popup(text, kind, lane) {
  state.popups = [{ text, kind, x: 24 + lane * 26, y: 34 }];
  later(1400, () => { state.popups = []; draw(); });
}

function handSize() { return state.relics.includes('pocket') ? 6 : 5; }

function newCampaign() {
  state.token++;
  state.rng = makeRng(seed);
  state.festival = 0;
  state.relics = [];
  state.extraCards = [];
  state.ledger = [];
  state.campaignWon = false;
  state.bestWin = null;
  state.worstLoss = null;
  state.confetti = false;
  state.banner = null;
  state.popups = [];
  state.falling = null;
}

function startFestival(index) {
  state.token++;
  state.festival = index;
  state.screen = 'duel';
  state.score = 0;
  state.rivalScore = 0;
  state.gust = 0;
  state.deck = buildDeck(state.rng, state.extraCards, 0);
  state.rivalDeck = buildDeck(state.rng, [], RIVALS[index].bias);
  state.hand = [];
  state.rivalHand = [];
  state.discard = [];
  state.rivalDiscard = [];
  drawCards(state, 'you', handSize());
  drawCards(state, 'rival', 5);
  state.message = `${RIVALS[index].name} ${RIVALS[index].title}: “${RIVALS[index].taunt}” First to ${TARGET} wins ${RIVALS[index].place}.`;
  newGust();
}

function newGust() {
  state.gust++;
  state.playsMade = 0;
  state.selected = null;
  state.falling = null;
  state.lanes = [{ you: null, rival: null }, { you: null, rival: null }, { you: null, rival: null }];
  state.wind = state.rng() < 0.5 ? 0 : 2;
  state.phase = 'play';
  refreshIntent();
  sfx.wind();
  draw();
}

function refreshIntent() {
  state.plan = planRivalMove(state, RIVALS[state.festival]);
  state.intent = intentText(state, state.plan);
}

// Play one card for `who` into a lane. Handles replacement, cuts, scoring
// popups and the festival-end check. Returns true if a cut happened.
function playCard(who, handIndex, lane) {
  const hand = who === 'you' ? state.hand : state.rivalHand;
  const foe = who === 'you' ? 'rival' : 'you';
  const card = hand[handIndex];
  if (!card) return false;
  hand.splice(handIndex, 1);
  const cut = wouldCut(state, card, lane, who);
  const victim = state.lanes[lane][foe];
  if (state.lanes[lane][who]) (who === 'you' ? state.discard : state.rivalDiscard).push(state.lanes[lane][who]);
  state.lanes[lane][who] = card;
  if (cut && victim) {
    state.lanes[lane][foe] = null;
    state.falling = { lane, who: foe, card: victim };
    (foe === 'you' ? state.discard : state.rivalDiscard).push(victim);
    const points = cutPoints(state, who);
    if (who === 'you') state.score += points; else state.rivalScore += points;
    const a = effectiveHeight(state, card, lane, who);
    const b = effectiveHeight(state, victim, lane, foe);
    if (who === 'you') {
      sfx.cut();
      showBanner('good', `✂ STRING CUT! +${points}`, `${a} beats ${b} in ${LANES[lane].name} — ${victim.name} falls!`);
      popup(`+${points} CUT!`, 'gold', lane);
      state.message = `You cut ${RIVALS[state.festival].name.split(' ')[0]}'s ${victim.name} in ${LANES[lane].name}! +${points} festival points.`;
    } else {
      sfx.cutAgainst();
      showBanner('', '✂ YOUR STRING IS CUT!', `${a} beats ${b} in ${LANES[lane].name} — ${victim.name} falls. Rival +${points}.`);
      popup(`+${points} rival`, 'bad', lane);
      state.message = `${RIVALS[state.festival].name} cut your ${victim.name} in ${LANES[lane].name}. Answer with a taller kite!`;
    }
    later(1250, () => { state.falling = null; draw(); });
  } else {
    if (who === 'you') { sfx.play(card.height); state.message = `Your ${card.name} (${effectiveHeight(state, card, lane, 'you')}) flies in ${LANES[lane].name}.`; }
    else { sfx.rivalPlay(card.height); state.message = `${RIVALS[state.festival].name} flies ${card.name} (${effectiveHeight(state, card, lane, 'rival')}) in ${LANES[lane].name}.`; }
  }
  const ladder = ladderOf(state.lanes, who);
  if (ladder && !cut) {
    sfx.ladder();
    state.message += who === 'you' ? ` LADDER ${ladder.heights.join('<')} formed — hold it to gust end!` : ` Rival LADDER ${ladder.heights.join('<')} — cut it before scoring!`;
  }
  return cut;
}

function festivalOver() {
  return (state.score >= TARGET || state.rivalScore >= TARGET) && state.score !== state.rivalScore;
}

function endFestival() {
  state.phase = 'festivalEnd';
  state.festivalWon = state.score > state.rivalScore;
  state.ledger[state.festival] = { won: state.festivalWon, you: state.score, rival: state.rivalScore };
  if (state.festivalWon) {
    if (!state.bestWin || state.score - state.rivalScore > state.bestWin.you - state.bestWin.rival) state.bestWin = { you: state.score, rival: state.rivalScore };
    state.confetti = true;
    sfx.win();
    showBanner('gold', `🏆 ${RIVALS[state.festival].place.toUpperCase()} WON!`, `${state.score} to ${state.rivalScore} — the crowd ties ribbons to your string.`, 2400);
    state.message = `Festival won ${state.score}–${state.rivalScore}! ${state.festival < 4 ? 'Draft a card and a relic next.' : 'You are champion of the Sky Throne!'}`;
  } else {
    if (!state.worstLoss || state.rivalScore - state.score > state.worstLoss.rival - state.worstLoss.you) state.worstLoss = { you: state.score, rival: state.rivalScore };
    sfx.lose();
    showBanner('', '✂ FESTIVAL LOST', `${RIVALS[state.festival].name} reached ${TARGET} first, ${state.rivalScore} to ${state.score}.`, 2400);
    state.message = `Your string was cut at ${RIVALS[state.festival].place}. The ledger keeps both victory and defeat — fly again.`;
  }
  draw();
}

function rivalTurn() {
  if (state.phase !== 'rival') return;
  const plan = state.plan && state.rivalHand[state.plan.handIndex] ? state.plan : planRivalMove(state, RIVALS[state.festival]);
  if (plan) playCard('rival', plan.handIndex, plan.lane);
  state.playsMade++;
  if (festivalOver()) { endFestival(); return; }
  if (state.playsMade >= PLAYS_PER_GUST) {
    state.phase = 'gustEnd';
    const preview = scoreGust(state);
    state.message = `Gust ${state.gust} flown! Lane scores: ${preview.lines.join(' · ')} — press Space to bank them.`;
    draw();
    return;
  }
  state.phase = 'play';
  refreshIntent();
  draw();
}

function bankGust() {
  const result = scoreGust(state);
  state.score += result.youGain;
  state.rivalScore += result.rivalGain;
  if (result.myLadder) sfx.ladder(); else sfx.score();
  showBanner('info', `GUST ${state.gust} SCORED`, `You +${result.youGain} · Rival +${result.rivalGain}${result.myLadder ? ' · LADDER!' : ''}`, 1600);
  for (const lane of state.lanes) {
    if (lane.you) state.discard.push(lane.you);
    if (lane.rival) state.rivalDiscard.push(lane.rival);
  }
  state.message = result.lines.join(' · ');
  if (festivalOver()) { endFestival(); return; }
  drawCards(state, 'you', Math.max(0, handSize() - state.hand.length));
  drawCards(state, 'rival', Math.max(0, 5 - state.rivalHand.length));
  later(900, () => { newGust(); state.message = `Gust ${state.gust}: wind favours ${LANES[state.wind].name}. ${state.intent}`; draw(); });
  draw();
}

function openDraft() {
  state.screen = 'draft';
  state.draftPick = null;
  state.relicPick = null;
  const suits = shuffle(state.rng, [0, 1, 2, 3]).slice(0, 3);
  state.draftCards = suits.map((suit) => ({ uid: 5000 + Math.floor(state.rng() * 4000), suit, height: 6 + Math.floor(state.rng() * 4), name: '' }));
  // Name drafted cards properly through the deck factory naming.
  state.draftCards = state.draftCards.map((c) => {
    const named = buildDeck(state.rng, [c]).find((x) => x.suit === c.suit && x.height === c.height);
    return named;
  });
  const unowned = RELICS.filter((r) => !state.relics.includes(r.id));
  state.draftRelics = shuffle(state.rng, unowned).slice(0, 2);
  sfx.draft();
  draw();
}

function openResults() {
  state.screen = 'results';
  state.campaignWon = state.ledger.filter(Boolean).length === 5 && state.ledger[4]?.won === true;
  state.confetti = state.campaignWon;
  draw();
}

const actions = {
  start() { newCampaign(); startFestival(0); },
  restart() { newCampaign(); startFestival(0); },
  menu() { state.token++; state.screen = 'title'; state.banner = null; state.confetti = false; draw(); },
  howto() { state.showHowto = !state.showHowto; draw(); },
  mute() { state.muted = !state.muted; setMuted(state.muted); draw(); },
  card(index) {
    if (state.screen !== 'duel' || state.phase !== 'play' || !state.hand[index]) return;
    state.selected = state.selected === index ? null : index;
    sfx.select();
    draw();
  },
  lane(lane) {
    if (state.screen !== 'duel' || state.phase !== 'play' || state.selected === null) return;
    const handIndex = state.selected;
    state.selected = null;
    playCard('you', handIndex, lane);
    if (festivalOver()) { endFestival(); return; }
    state.phase = 'rival';
    draw();
    later(750, rivalTurn);
  },
  continue() {
    if (state.screen === 'title') { actions.start(); return; }
    if (state.screen === 'draft') { actions.draftDone(); return; }
    if (state.screen === 'results') { actions.restart(); return; }
    if (state.phase === 'gustEnd') bankGust();
    else if (state.phase === 'festivalEnd') {
      state.confetti = false;
      state.banner = null;
      if (state.festivalWon && state.festival < 4) openDraft();
      else openResults();
    }
  },
  draftCard(index) { state.draftPick = index; sfx.select(); draw(); },
  draftRelic(index) { state.relicPick = index; sfx.select(); draw(); },
  draftDone() {
    if (state.draftPick === null || state.relicPick === null) return;
    const card = state.draftCards[state.draftPick];
    state.extraCards.push({ suit: card.suit, height: card.height });
    state.relics.push(state.draftRelics[state.relicPick].id);
    startFestival(state.festival + 1);
  },
};

attachInput(stage, actions);
fitStage(stage);
window.addEventListener('resize', () => fitStage(stage));

const shot = params.get('shot');
if (shot) {
  // Build a real campaign state first, then freeze the requested scene.
  newCampaign();
  startFestival(0);
  applyShot(state, shot);
}
draw();

// Small public handle for automated playtests and curious judges.
window.KITEFALL = { state, actions, startFestival, newCampaign };
