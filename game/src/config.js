// KITEFALL — static data: suits, lanes, rivals, relics, campaign.
// Four suits are told apart by shape AND colour, never by text alone:
// crimson diamond, teal delta, gold orb, violet box.
export const SUITS = [
  { id: 'diamond', name: 'Crimson Diamond', short: 'DIAMOND', glyph: '◆', color: '#d7263d', deep: '#8f1023', pale: '#ffe3e8', pattern: 'mandala', accent: '#ffb703' },
  { id: 'delta', name: 'Teal Delta', short: 'DELTA', glyph: '▲', color: '#008f8c', deep: '#005f5d', pale: '#d8f6f2', pattern: 'stripes', accent: '#ffd23f' },
  { id: 'orb', name: 'Gold Orb', short: 'ORB', glyph: '●', color: '#f2a007', deep: '#9a6200', pale: '#fff0cf', pattern: 'sun', accent: '#d7263d' },
  { id: 'box', name: 'Violet Box', short: 'BOX', glyph: '■', color: '#7b2cbf', deep: '#4a148c', pale: '#efe0ff', pattern: 'waves', accent: '#2ec4b6' },
];

export const LANES = [
  { id: 'low', name: 'LOW', key: 'Q', hint: 'sheltered air' },
  { id: 'mid', name: 'MID', key: 'W', hint: 'steady air' },
  { id: 'high', name: 'HIGH', key: 'E', hint: 'thin, fast air' },
];

// The five festivals of the campaign. skill 0..1 is how often the rival
// takes its best move; bias shifts its deck toward taller kites.
export const RIVALS = [
  { name: 'Pippa Vale', place: 'Meadow Fair', title: 'the Ribbon Runner', color: '#008f8c', skill: 0.45, bias: 0, taunt: 'Catch my tail if you can!' },
  { name: 'Bram Kite', place: 'Harbour Gusts', title: 'the String-Cutter', color: '#d7263d', skill: 0.62, bias: 1, taunt: 'I snip first and smile after.' },
  { name: 'Sora Lin', place: 'Temple Winds', title: 'the Ladder Weaver', color: '#7b2cbf', skill: 0.76, bias: 1, taunt: 'Three kites, one ascending song.' },
  { name: 'Madame Vex', place: 'Carnival Heights', title: 'the Wind Reader', color: '#f2a007', skill: 0.85, bias: 2, taunt: 'The wind already told me your move.' },
  { name: 'King Alto', place: 'Sky Throne Final', title: 'the Uncut King', color: '#123a7a', skill: 0.97, bias: 2, taunt: 'No string of mine has ever fallen.' },
];

// Tail-ribbon relics: pick one between festivals, they stack for the run.
export const RELICS = [
  { id: 'tailwind', name: 'Tailwind Ribbon', glyph: '🎀', text: 'Your wind bonus is +3 instead of +2.' },
  { id: 'razor', name: 'Razor String', glyph: '✂', text: 'You cut a rival string by beating it by 2, not 3.' },
  { id: 'ladderkite', name: 'Ladder Kite', glyph: '🪜', text: 'Your ladder bonus is +9 instead of +6.' },
  { id: 'pocket', name: 'Deep Pocket', glyph: '🧤', text: 'Draw +1 card: your hand holds 6 kites.' },
  { id: 'secondgust', name: 'Second Gust', glyph: '💨', text: 'Every cut you make scores +7 instead of +5.' },
  { id: 'steady', name: 'Steady Hand', glyph: '✋', text: 'Tied lanes score +2 for you at gust end.' },
];

export const TARGET = 30; // festival points to win a festival
export const PLAYS_PER_GUST = 3; // cards each flyer plays before scoring
export const CUT_POINTS = 5;
export const LADDER_POINTS = 6;

export const CARD_NAMES = {
  diamond: ['Ember', 'Garnet', 'Carnival', 'Scarlet', 'Festival', 'Ruby', 'Bonfire', 'Crown', 'Heartfire'],
  delta: ['Lagoon', 'Harbour', 'Reef', 'Monsoon', 'Current', 'Tidepool', 'Breaker', 'Deepwater', 'Tsunami'],
  orb: ['Dawn', 'Marigold', 'Sunbeam', 'Honey', 'Solstice', 'Amber', 'Noon', 'Eclipse', 'Supernova'],
  box: ['Violet', 'Twilight', 'Amethyst', 'Dusk', 'Nebula', 'Orchid', 'Midnight', 'Aurora', 'Voidstar'],
};
