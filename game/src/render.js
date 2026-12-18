// KITEFALL — all drawing: procedural kite art (SVG patterns per suit),
// cards, the duel table, title, draft and results screens. Pure functions
// of state; input.js turns clicks/keys into actions via data attributes.
import { SUITS, LANES, RIVALS, RELICS, TARGET, PLAYS_PER_GUST } from './config.js';
import { windBonus, effectiveHeight, ladderOf, wouldCut, cutPoints, ladderPoints } from './rules.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- procedural kite art ----------
// Diamond kite with black outline, saturated pattern family per suit and a
// ribbon tail — festival kites, drawn fresh for every card, no image files.
function patternArt(suit, uid) {
  const c = suit.color;
  const a = suit.accent;
  if (suit.pattern === 'gem') {
    // Faceted gem: hard triangular facets, nothing like the orb's sun rays.
    return `<rect width="100" height="104" fill="${suit.deep}"/>
      <polygon points="50,4 94,50 50,50" fill="${c}"/><polygon points="50,4 6,50 50,50" fill="#ff5a76"/>
      <polygon points="6,50 50,100 50,50" fill="${c}"/><polygon points="94,50 50,100 50,50" fill="#a4133c"/>
      <polygon points="50,22 72,50 50,78 28,50" fill="#fff7e6"/><polygon points="50,34 62,50 50,66 38,50" fill="${a}"/>
      <polygon points="50,43 56,50 50,57 44,50" fill="${suit.deep}"/>`;
  }
  if (suit.pattern === 'mandala') {
    let petals = '';
    for (let i = 0; i < 8; i++) petals += `<ellipse cx="50" cy="30" rx="7" ry="16" fill="${a}" opacity=".85" transform="rotate(${i * 45} 50 50)"/>`;
    return `<rect width="100" height="104" fill="${c}"/>${petals}<circle cx="50" cy="50" r="17" fill="#fff7e6"/><circle cx="50" cy="50" r="11" fill="${suit.deep}"/><circle cx="50" cy="50" r="5" fill="${a}"/>`;
  }
  if (suit.pattern === 'stripes') {
    let bands = '';
    for (let i = -2; i < 7; i++) bands += `<rect x="${i * 20}" y="-10" width="10" height="130" fill="${i % 2 ? a : '#ffffff'}" opacity=".8" transform="rotate(24 50 50)"/>`;
    return `<rect width="100" height="104" fill="${c}"/>${bands}<polygon points="50,26 70,62 30,62" fill="${suit.deep}"/><polygon points="50,36 61,56 39,56" fill="#fff7e6"/>`;
  }
  if (suit.pattern === 'sun') {
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<polygon points="50,50 45,6 55,6" fill="${i % 2 ? a : '#fff3c4'}" transform="rotate(${i * 30} 50 50)"/>`;
    return `<rect width="100" height="104" fill="${c}"/>${rays}<circle cx="50" cy="50" r="16" fill="#fff7e6"/><circle cx="50" cy="50" r="10" fill="${a}"/><circle cx="50" cy="50" r="4.5" fill="${suit.deep}"/>`;
  }
  let waves = '';
  for (let r = 0; r < 6; r++) {
    const y = 14 + r * 16;
    waves += `<path d="M-5 ${y} Q 12 ${y - 11} 30 ${y} T 65 ${y} T 105 ${y}" fill="none" stroke="${r % 2 ? a : '#ffffff'}" stroke-width="5" opacity=".85"/>`;
  }
  return `<rect width="100" height="104" fill="${c}"/>${waves}<rect x="36" y="36" width="28" height="28" fill="#fff7e6"/><rect x="43" y="43" width="14" height="14" fill="${suit.deep}"/>`;
}

export function kiteSvg(card, cls = '', sway = 0) {
  const suit = SUITS[card.suit];
  const uid = `k${card.uid}-${cls.replace(/\W/g, '')}-${sway}`;
  const bows = [0, 1, 2].map((i) => {
    const y = 108 + i * 13;
    const x = 50 + (i % 2 ? 7 : -7);
    return `<polygon points="${x},${y} ${x - 9},${y - 5} ${x - 9},${y + 5}" fill="${suit.accent}" stroke="#14202e" stroke-width="1.6"/><polygon points="${x},${y} ${x + 9},${y - 5} ${x + 9},${y + 5}" fill="${suit.color}" stroke="#14202e" stroke-width="1.6"/>`;
  }).join('');
  return `<svg class="kite ${cls}" viewBox="0 0 100 148" style="--sway:${sway}s" aria-label="${esc(card.name)}">
    <defs><clipPath id="${uid}"><polygon points="50,3 94,50 50,99 6,50"/></clipPath></defs>
    <path d="M50 99 Q 42 118 50 146" fill="none" stroke="#14202e" stroke-width="2.4"/>
    ${bows}
    <g clip-path="url(#${uid})">${patternArt(suit, uid)}</g>
    <polygon points="50,3 94,50 50,99 6,50" fill="none" stroke="#14202e" stroke-width="4" stroke-linejoin="round"/>
    <line x1="50" y1="3" x2="50" y2="99" stroke="#14202e" stroke-width="2" opacity=".55"/>
    <line x1="6" y1="50" x2="94" y2="50" stroke="#14202e" stroke-width="2" opacity=".55"/>
  </svg>`;
}

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const pips = '●'.repeat(Math.min(9, card.height));
  return `<button class="card ${opts.cls || ''} ${opts.selected ? 'selected' : ''}" data-action="${opts.action || ''}" data-index="${opts.index ?? ''}" style="--suit:${suit.color};--deep:${suit.deep};--pale:${suit.pale}" ${opts.disabled ? 'disabled' : ''} aria-label="${esc(card.name)}, height ${card.height}">
    <span class="card-top"><b class="card-height">${card.height}</b><span class="card-glyph">${suit.glyph}</span></span>
    ${kiteSvg(card, 'card-kite', opts.sway || 0)}
    <span class="card-name${card.name.length >= 16 ? ' name-xl' : card.name.length >= 13 ? ' name-long' : ''}">${esc(card.name)}</span>
    <span class="card-suit">${suit.glyph} ${suit.short} · HEIGHT ${card.height}</span>
    <span class="card-pips">${pips}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

function miniCardHtml(card, planned) {
  const suit = SUITS[card.suit];
  return `<div class="mini-card ${planned ? 'planned' : ''}" style="--suit:${suit.color};--pale:${suit.pale}" title="${esc(card.name)} height ${card.height}">
    <b>${card.height}</b><span>${suit.glyph}</span>${kiteSvg(card, 'mini-kite')}
    ${planned ? '<em class="planned-tag">NEXT</em>' : ''}
  </div>`;
}

// Distant festival kites + clouds that dress every sky (fixed positions).
const SKY_KITES = [
  { s: 0, h: 7, x: 4, y: 9, r: -8 }, { s: 1, h: 5, x: 88, y: 6, r: 7 }, { s: 2, h: 9, x: 76, y: 16, r: -5 },
  { s: 3, h: 4, x: 14, y: 20, r: 6 }, { s: 1, h: 8, x: 94, y: 30, r: -10 }, { s: 0, h: 3, x: 2, y: 38, r: 9 },
];
export function skyDecor() {
  const kites = SKY_KITES.map((k, i) => `<div class="sky-kite" style="left:${k.x}%;top:${k.y}%;transform:rotate(${k.r}deg)">${kiteSvg({ uid: 9000 + i, suit: k.s, height: k.h, name: 'festival kite' }, 'sky-kite-svg', i * 0.7)}</div>`).join('');
  const clouds = [[8, 12, 150], [62, 6, 190], [84, 24, 130], [30, 30, 110], [48, 14, 90]]
    .map(([x, y, w]) => `<div class="cloud" style="left:${x}%;top:${y}%;width:${w}px"></div>`).join('');
  return `<div class="sky-decor" aria-hidden="true">${clouds}${kites}<div class="sun-disc"></div></div>`;
}

function campaignStrip(state, big = false) {
  return `<div class="campaign-strip ${big ? 'big' : ''}">${RIVALS.map((r, i) => {
    const done = state.ledger[i];
    const cls = done ? (done.won ? 'won' : 'lost') : i === state.festival ? 'current' : '';
    const mark = done ? (done.won ? '★ WON' : '✂ LOST') : i === state.festival ? '▶ NOW' : '·';
    return `<div class="fest-node ${cls}"><span class="fest-num">${i + 1}</span><b>${esc(r.place)}</b><small>${esc(r.name)}</small><em>${mark}</em></div>${i < 4 ? '<span class="fest-link"></span>' : ''}`;
  }).join('')}</div>`;
}

function scoreBar(label, score, color) {
  const pct = Math.min(100, (score / TARGET) * 100);
  return `<div class="score-block"><div class="score-label"><span>${label}</span><b>${score} / ${TARGET}</b></div><div class="score-track"><div class="score-fill" style="width:${pct}%;background:${color}"></div></div></div>`;
}

// ---------- title ----------
export function renderTitle(state) {
  const heroL = { uid: 7001, suit: 0, height: 9, name: 'Heartfire Diamond' };
  const heroR = { uid: 7002, suit: 1, height: 8, name: 'Deepwater Delta' };
  const heroM = { uid: 7003, suit: 2, height: 9, name: 'Supernova Orb' };
  return `${skyDecor()}
  <section class="screen title-screen">
    <div class="hero-kites"><div class="hero-kite left">${kiteSvg(heroL, 'hero-svg', 0)}<span class="hero-tag">9 ◆</span></div>
    <div class="hero-kite mid">${kiteSvg(heroM, 'hero-svg', 1.2)}<span class="hero-tag">9 ●</span></div>
    <div class="hero-kite right">${kiteSvg(heroR, 'hero-svg', 2.1)}<span class="hero-tag">8 ▲</span></div></div>
    <h1 class="game-title">KITE<span>FALL</span></h1>
    <p class="tagline">The festival kite-duel card game — fly taller, read the wind, <b>cut their string.</b></p>
    <div class="howto">
      <div class="howto-step"><b>1 · PLAY</b><p>Play a kite card into LOW, MID or HIGH sky. Wind favours one lane: <b>+2</b> there, <b>−2</b> opposite.</p></div>
      <div class="howto-step cut-step"><b>2 · CUT ✂</b><p>Beat their kite by <b>3+</b> in a lane to <b>cut its string</b>: +5 points and it falls.</p></div>
      <div class="howto-step"><b>3 · LADDER 🪜</b><p>Same suit ascending LOW&lt;MID&lt;HIGH is a <b>ladder: +6</b>. First to <b>30</b> wins the festival.</p></div>
    </div>
    ${campaignStrip(state, true)}
    <div class="title-actions">
      <button class="btn primary big-btn" data-action="start">▶ START FESTIVAL 1 — Meadow Fair</button>
      <button class="btn" data-action="howto">How to play</button>
      <button class="btn" data-action="mute">${state.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
    </div>
    <p class="controls-line">Click a card, then a lane · Keys <b>1–6</b> pick card · <b>Q W E</b> lanes · <b>Space</b> continue · <b>R</b> restart · 5 festivals, draft + relic between each</p>
    ${state.showHowto ? howtoOverlay() : ''}
  </section>`;
}

function howtoOverlay() {
  return `<div class="overlay"><div class="panel howto-panel">
    <h2>How to fly</h2>
    <ul>
      <li><b>Each gust</b> you and the rival alternate playing <b>${PLAYS_PER_GUST} kite cards</b> into the 3 sky lanes. Then lanes score and clear.</li>
      <li><b>Effective height</b> = card HEIGHT + wind. The maths is printed on every kite, e.g. <b>7+2=9</b>.</li>
      <li><b>Cut:</b> play a kite beating the rival kite in that lane by <b>3+</b> → their string is cut, <b>+5</b>, their kite falls. They can cut you back!</li>
      <li><b>Lane score:</b> at gust end the higher kite in each lane scores the difference. Unopposed kites score a little too.</li>
      <li><b>Ladder:</b> your 3 kites one suit, ascending LOW&lt;MID&lt;HIGH → <b>+6</b> bonus.</li>
      <li><b>Intent:</b> the rival's next move is badged before you play — block it, bait it, or cut first.</li>
      <li><b>Campaign:</b> win 5 festivals. Between them draft 1 of 3 cards and take a tail-ribbon relic.</li>
    </ul>
    <button class="btn primary" data-action="howto">Got it — back</button>
  </div></div>`;
}

// ---------- duel ----------
function laneKite(state, laneIndex, who) {
  const card = state.lanes[laneIndex][who];
  const falling = state.falling && state.falling.lane === laneIndex && state.falling.who === who;
  if (!card && !falling) return `<div class="lane-slot empty ${who}"><span>${who === 'you' ? 'your sky' : 'rival sky'}</span></div>`;
  const shown = card || state.falling.card;
  const bonus = windBonus(state, laneIndex, who);
  const eff = effectiveHeight(state, shown, laneIndex, who);
  const maths = bonus === 0 ? `${shown.height}` : `${shown.height}${bonus > 0 ? '+' : '−'}${Math.abs(bonus)}=${eff}`;
  const suit = SUITS[shown.suit];
  return `<div class="lane-slot filled ${who} ${falling ? 'falling' : ''}" style="--suit:${suit.color}">
    ${kiteSvg(shown, 'lane-kite', laneIndex * 0.9 + (who === 'you' ? 0.4 : 0))}
    <div class="lane-maths"><b>${maths}</b><span>${suit.glyph} ${suit.short} ${shown.height}</span></div>
    ${falling ? '<div class="cut-stamp">✂ CUT!</div>' : ''}
  </div>`;
}

export function renderDuel(state) {
  const rival = RIVALS[state.festival];
  const windLane = LANES[state.wind];
  const ladder = ladderOf(state.lanes, 'you');
  const rivalLadder = ladderOf(state.lanes, 'rival');
  const lanes = LANES.map((lane, i) => {
    const bonus = windBonus(state, i, 'you');
    const badge = bonus > 0 ? `<span class="wind-badge good">WIND +${bonus}</span>` : bonus < 0 ? `<span class="wind-badge bad">WIND ${bonus}</span>` : '<span class="wind-badge flat">WIND 0</span>';
    const mine = state.lanes[i].you;
    const theirs = state.lanes[i].rival;
    let vs = '<span class="vs-badge">VS</span>';
    if (mine && theirs) {
      const a = effectiveHeight(state, mine, i, 'you');
      const b = effectiveHeight(state, theirs, i, 'rival');
      vs = `<span class="vs-badge ${a > b ? 'winning' : a < b ? 'losing' : ''}">${a} — ${b}</span>`;
    }
    // Decision forecast: with a card selected, every lane badge previews
    // exactly what playing it there does — cut, lane win, ladder formed or
    // broken — so the trade-off is readable before committing.
    const picked = state.phase === 'play' && state.selected !== null ? state.hand[state.selected] : null;
    if (picked) {
      const eff = effectiveHeight(state, picked, i, 'you');
      const foeEff = theirs ? effectiveHeight(state, theirs, i, 'rival') : null;
      const simulated = state.lanes.map((l, j) => (j === i ? { you: picked, rival: l.rival } : l));
      const ladderAfter = ladderOf(simulated, 'you');
      let outcome;
      let cls = 'preview';
      if (wouldCut(state, picked, i, 'you')) { outcome = `✂ CUT +${cutPoints(state, 'you')}`; cls += ' cut'; }
      else if (foeEff === null) { outcome = `unopposed +${Math.max(1, eff - 4)}`; cls += ' winning'; }
      else if (eff > foeEff) { outcome = `wins lane +${eff - foeEff}`; cls += ' winning'; }
      else if (eff === foeEff) outcome = 'ties lane';
      else { outcome = `loses lane −${foeEff - eff}`; cls += ' losing'; }
      if (ladderAfter && !ladder) outcome += ` · 🪜 LADDER +${ladderPoints(state, 'you')}`;
      else if (ladder && !ladderAfter) outcome += ' · ⚠ breaks ladder';
      vs = `<span class="vs-badge ${cls}">▶ ${eff}${foeEff === null ? '' : ` vs ${foeEff}`} · ${outcome}</span>`;
    }
    return `<div class="lane ${state.wind === i ? 'windy' : ''} ${state.selected !== null && state.phase === 'play' ? 'targetable' : ''}" data-action="lane" data-index="${i}">
      <div class="lane-head"><b>${lane.name}</b>${badge}<small class="lane-key">${lane.key}</small></div>
      ${laneKite(state, i, 'rival')}
      <div class="lane-mid">${vs}</div>
      ${laneKite(state, i, 'you')}
    </div>`;
  }).join('');

  const hand = state.hand.map((card, i) => cardHtml(card, {
    action: 'card', index: i, selected: state.selected === i, key: i + 1,
    disabled: state.phase !== 'play', sway: i * 0.5,
  })).join('');
  const rivalHand = state.rivalHand.map((card, i) => miniCardHtml(card, state.plan && state.plan.handIndex === i)).join('');
  const relics = state.relics.length
    ? state.relics.map((id) => { const r = RELICS.find((x) => x.id === id); return `<span class="relic-chip" title="${esc(r.text)}">${r.glyph} ${esc(r.name)}</span>`; }).join('')
    : '<span class="relic-chip none">no relics yet — win a festival</span>';

  return `${skyDecor()}
  <section class="screen duel-screen">
    <header class="duel-top">
      <div class="brand">KITE<span>FALL</span></div>
      <div class="festival-label">Festival ${state.festival + 1}/5 · <b>${esc(rival.place)}</b></div>
      ${scoreBar('YOU', state.score, '#2ec4b6')}
      <div class="gust-label">GUST ${state.gust}<br><small>play ${Math.min(state.playsMade + 1, PLAYS_PER_GUST)}/${PLAYS_PER_GUST}</small></div>
      ${scoreBar(esc(rival.name.split(' ')[0].toUpperCase()), state.rivalScore, '#d7263d')}
      <div class="top-btns"><button class="btn small" data-action="mute">${state.muted ? '🔇' : '🔊'}</button><button class="btn small" data-action="restart">↻ R</button><button class="btn small" data-action="menu">Menu</button></div>
    </header>

    <div class="rival-row">
      <div class="flyer-badge rival-badge" style="--flyer:${rival.color}"><span class="flyer-face">${kiteSvg({ uid: 7200 + state.festival, suit: state.festival % 4, height: 9, name: rival.name }, 'badge-kite')}</span><div><b>${esc(rival.name)}</b><small>${esc(rival.title)} · “${esc(rival.taunt)}”</small></div></div>
      <div class="rival-hand"><span class="hand-label">RIVAL HAND</span>${rivalHand || '<span class="hand-empty">no cards</span>'}</div>
      <div class="intent-badge ${state.intent.includes('CUT') ? 'danger' : ''}">👁 INTENT: ${esc(state.intent)}</div>
    </div>

    <div class="wind-banner">≋ WIND FAVOURS <b>${windLane.name}</b> <span class="wind-arrow">${state.wind === 2 ? '⬆' : '⬇'}</span> ${windLane.name} +2 · ${LANES[2 - state.wind].name} −2 · MID 0</div>

    <div class="lanes-wrap">
      <div class="lanes">${lanes}</div>
      ${ladder ? `<svg class="ladder-string" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><polyline points="168,240 492,212 818,188" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/><polyline points="168,240 492,212 818,188" fill="none" stroke="#14202e" stroke-width="2.5" stroke-linecap="round" opacity=".55"/><circle cx="168" cy="240" r="9" fill="#ffd23f" stroke="#14202e" stroke-width="3"/><circle cx="492" cy="212" r="9" fill="#ffd23f" stroke="#14202e" stroke-width="3"/><circle cx="818" cy="188" r="9" fill="#ffd23f" stroke="#14202e" stroke-width="3"/></svg>` : ''}
      ${ladder ? `<div class="ladder-banner you">🪜 YOUR LADDER ${ladder.heights.join(' < ')} — +${state.relics.includes('ladderkite') ? 9 : 6} at gust end!</div>` : ''}
      ${rivalLadder ? `<div class="ladder-banner rival">🪜 RIVAL LADDER ${rivalLadder.heights.join(' < ')} — cut it or lose 6!</div>` : ''}
    </div>

    <div class="message-line">${esc(state.message)}</div>
    <div class="rule-strip">✂ BEAT THEIR KITE BY 3 TO CUT THE STRING · +5 &nbsp;|&nbsp; 🪜 LADDER SAME SUIT ASCENDING +6 &nbsp;|&nbsp; FIRST TO ${TARGET} WINS</div>

    <div class="player-row">
      <div class="player-side"><div class="flyer-badge you-badge"><span class="flyer-face">${kiteSvg({ uid: 7299, suit: 2, height: 9, name: 'You' }, 'badge-kite')}</span><div><b>YOU</b><small>deck ${state.deck.length} · discard ${state.discard.length}</small></div></div>
      <div class="relics">${relics}</div></div>
      <div class="hand">${hand}</div>
      <div class="player-actions">
        ${state.phase === 'gustEnd' ? '<button class="btn primary big-btn" data-action="continue">Score the gust ▶</button>' : ''}
        ${state.phase === 'festivalEnd' ? `<button class="btn primary big-btn" data-action="continue">${state.festivalWon ? 'Draft & relic ▶' : 'See results ▶'}</button>` : ''}
        <p class="hint">${state.phase === 'play' ? (state.selected === null ? 'Pick a kite card (1–6) — lane badges then preview every result.' : 'Lane badges preview the result. Click a lane — or press Q / W / E.') : 'Space to continue'}</p>
      </div>
    </div>

    ${state.banner ? `<div class="banner ${state.banner.kind}"><b>${esc(state.banner.title)}</b><span>${esc(state.banner.sub)}</span></div>` : ''}
    ${state.popups.map((p) => `<div class="popup ${p.kind}" style="left:${p.x}%;top:${p.y}%">${esc(p.text)}</div>`).join('')}
    ${state.confetti ? confettiHtml() : ''}
  </section>`;
}

function confettiHtml() {
  let pieces = '';
  const colors = ['#d7263d', '#008f8c', '#f2a007', '#7b2cbf', '#2ec4b6', '#ffd23f'];
  for (let i = 0; i < 42; i++) {
    const x = (i * 37) % 100;
    const delay = (i % 10) * 0.12;
    pieces += `<span class="confetti" style="left:${x}%;background:${colors[i % colors.length]};animation-delay:${delay}s;transform:rotate(${i * 47}deg)"></span>`;
  }
  return `<div class="confetti-wrap" aria-hidden="true">${pieces}</div>`;
}

// ---------- draft ----------
export function renderDraft(state) {
  const rival = RIVALS[state.festival];
  const cards = state.draftCards.map((card, i) => cardHtml(card, {
    action: 'draftCard', index: i, cls: 'draft-card', selected: state.draftPick === i, sway: i,
  })).join('');
  const relics = state.draftRelics.map((relic, i) => `
    <button class="relic-card ${state.relicPick === i ? 'selected' : ''}" data-action="draftRelic" data-index="${i}">
      <span class="relic-glyph">${relic.glyph}</span><b>${esc(relic.name)}</b><p>${esc(relic.text)}</p>
      <small>tail-ribbon relic · keeps for the whole run</small>
    </button>`).join('');
  const ready = state.draftPick !== null && state.relicPick !== null;
  return `${skyDecor()}
  <section class="screen draft-screen">
    <h2 class="screen-title">🏆 ${esc(rival.place)} WON — ${state.score} to ${state.rivalScore}</h2>
    <p class="screen-sub">The crowd ties ribbons to your string. Draft <b>1 card</b> into your deck and take <b>1 relic</b> before ${esc(RIVALS[state.festival + 1].place)}.</p>
    ${campaignStrip(state)}
    <h3 class="draft-head">① DRAFT A KITE — pick 1 of 3 ${state.draftPick !== null ? '✓' : ''}</h3>
    <div class="draft-cards">${cards}</div>
    <h3 class="draft-head">② TAIL-RIBBON RELIC — pick 1 of 2 ${state.relicPick !== null ? '✓' : ''}</h3>
    <div class="draft-relics">${relics}</div>
    <button class="btn primary big-btn" data-action="draftDone" ${ready ? '' : 'disabled'}>${ready ? `▶ Fly to Festival ${state.festival + 2}: ${esc(RIVALS[state.festival + 1].place)}` : 'Pick a card and a relic first'}</button>
  </section>`;
}

// ---------- results: victory AND defeat, the campaign ledger ----------
export function renderResults(state) {
  const champion = { uid: 7101, suit: 2, height: 9, name: 'Supernova Orb' };
  const fallen = { uid: 7102, suit: 0, height: 4, name: 'Scarlet Diamond' };
  const wins = state.ledger.filter((l) => l && l.won).length;
  const losses = state.ledger.filter((l) => l && !l.won).length;
  const rows = RIVALS.map((r, i) => {
    const l = state.ledger[i];
    if (!l) return `<tr class="pending"><td>${i + 1}</td><td>${esc(r.place)}</td><td>${esc(r.name)}</td><td colspan="2">not flown yet</td></tr>`;
    return `<tr class="${l.won ? 'won' : 'lost'}"><td>${i + 1}</td><td>${esc(r.place)}</td><td>${esc(r.name)}</td><td>${l.won ? '★ VICTORY' : '✂ DEFEAT'}</td><td>${l.you} — ${l.rival}</td></tr>`;
  }).join('');
  const headline = state.campaignWon ? '👑 CHAMPION OF THE SKY THRONE!' : losses && !state.campaignWon ? '✂ YOUR STRING WAS CUT' : 'FESTIVAL LEDGER';
  return `${skyDecor()}
  <section class="screen results-screen">
    <h2 class="screen-title">${headline}</h2>
    <p class="screen-sub">${wins} festival${wins === 1 ? '' : 's'} won · ${losses} lost · relics carried: ${state.relics.length ? state.relics.map((id) => RELICS.find((r) => r.id === id).glyph).join(' ') : 'none'}</p>
    <div class="results-panels">
      <div class="result-panel victory ${wins ? '' : 'dim'}">
        <div class="result-kite champion">${kiteSvg(champion, 'result-svg', 0.5)}</div>
        <h3>★ BEST WIN</h3><p>Champion kite still flying.<br>First to ${TARGET} — the crowd keeps your ribbon.</p>
        <b class="result-score">${state.bestWin ? `${state.bestWin.you} — ${state.bestWin.rival}` : '—'}</b>
      </div>
      <div class="ledger-panel">
        <h3>📜 CAMPAIGN LEDGER</h3>
        <table class="ledger"><thead><tr><th>#</th><th>Festival</th><th>Rival</th><th>Result</th><th>Score</th></tr></thead><tbody>${rows}</tbody></table>
        ${campaignStrip(state)}
      </div>
      <div class="result-panel defeat ${losses ? '' : 'dim'}">
        <div class="result-kite fallen">${kiteSvg(fallen, 'result-svg', 0)}</div>
        <h3>✂ HARDEST LOSS</h3><p>Cut kite spiralling down.<br>The rival reached ${TARGET} first — fly again.</p>
        <b class="result-score">${state.worstLoss ? `${state.worstLoss.you} — ${state.worstLoss.rival}` : '—'}</b>
      </div>
    </div>
    <div class="title-actions">
      <button class="btn primary big-btn" data-action="restart">↻ Fly a new campaign (R)</button>
      <button class="btn" data-action="menu">Title screen</button>
    </div>
    ${state.confetti ? confettiHtml() : ''}
  </section>`;
}

export function render(state) {
  if (state.screen === 'title') return renderTitle(state);
  if (state.screen === 'draft') return renderDraft(state);
  if (state.screen === 'results') return renderResults(state);
  return renderDuel(state);
}
