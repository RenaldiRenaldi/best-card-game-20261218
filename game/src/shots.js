// KITEFALL — deterministic screenshot scenes (?shot=duel|title|draft|results).
// Each scene is a real game state the player can reach, frozen at its most
// readable moment: the duel cover shows all 3 lanes filled on both sides,
// the wind arrow, a CUT banner, both hands and the score maths.
import { makeCard } from './deck.js';
import { RELICS } from './config.js';

const C = (suit, height) => makeCard(suit, height);

export function applyShot(state, name) {
  state.freeze = true;
  if (name === 'title') {
    state.screen = 'title';
    state.festival = 0;
    return;
  }
  if (name === 'duel') {
    state.screen = 'duel';
    state.festival = 2; // Sora Lin, Temple Winds
    state.score = 18;
    state.rivalScore = 14;
    state.gust = 4;
    state.playsMade = 2;
    state.wind = 2; // HIGH +2, LOW -2, MID 0
    state.relics = ['razor'];
    // Your ladder: crimson diamond 3 < 5 < 7 ascending LOW/MID/HIGH.
    // Rival kites contest every lane; HIGH shows the cut maths 7+2=9 vs 4+2=6.
    state.lanes = [
      { you: C(0, 3), rival: C(1, 6) },
      { you: C(0, 5), rival: C(3, 5) },
      { you: C(0, 7), rival: C(2, 4) },
    ];
    state.hand = [C(1, 8), C(2, 9), C(3, 6), C(0, 8), C(1, 4)];
    state.rivalHand = [C(3, 8), C(1, 7), C(2, 5), C(0, 6)];
    state.selected = 1;
    state.phase = 'play';
    state.intent = '⚠ holds a CUT aimed at MID!';
    state.plan = { handIndex: 0, lane: 1, card: state.rivalHand[0] };
    state.message = 'Your crimson ladder 3 < 5 < 7 is flying! Sora threatens a cut in MID — block her or score first.';
    state.banner = { kind: 'good', title: '✂ STRING CUT! +5', sub: '9 beats 6 by 3 in HIGH — her gold kite falls!' };
    state.popups = [{ text: '+5 CUT!', kind: 'gold', x: 63, y: 30 }];
    state.deck = new Array(17).fill(null);
    state.discard = new Array(6).fill(null);
    return;
  }
  if (name === 'draft') {
    state.screen = 'draft';
    state.festival = 1;
    state.score = 32;
    state.rivalScore = 21;
    state.ledger = [{ won: true, you: 31, rival: 24 }, { won: true, you: 32, rival: 21 }];
    state.draftCards = [C(2, 9), C(0, 8), C(1, 7)];
    state.draftRelics = [RELICS.find((r) => r.id === 'tailwind'), RELICS.find((r) => r.id === 'ladderkite')];
    state.draftPick = 0;
    state.relicPick = null;
    return;
  }
  if (name === 'results') {
    state.screen = 'results';
    state.festival = 4;
    state.campaignWon = true;
    state.confetti = true;
    state.relics = ['razor', 'tailwind', 'pocket'];
    state.ledger = [
      { won: true, you: 31, rival: 24 },
      { won: false, you: 22, rival: 30 },
      { won: true, you: 30, rival: 27 },
      { won: true, you: 33, rival: 19 },
      { won: true, you: 30, rival: 28 },
    ];
    state.bestWin = { you: 33, rival: 19 };
    state.worstLoss = { you: 22, rival: 30 };
  }
}
