// puzzles.js — the clue chain. Every answer is deducible from something in plain sight:
//   1. Desk drawer keypad  0742  — the wall clock stopped at 7:42 (calendar: "the day it all stopped")
//   2. Glass cabinet       brass key from the drawer  → screwdriver
//   3. Floor safe dial     3981  — the painting's plaque "EST. 1893", read in a mirror (note in drawer)
//   4. Door panel          screwdriver opens it, battery from the safe powers it
//   5. Door code           1900  — lighthouse year 1893 + the hour the clock stopped (7), per the safe note
//   6. Iron key from the safe turns in the door. Dawn.

export const CODES = {
  drawer: '0742',
  safe: '3981',
  door: '1900',
};

export const ITEMS = {
  brassKey:    { icon: '🗝️', name: 'Brass key',   blurb: 'A small brass key, warm from the drawer. Something glass-fronted, perhaps?' },
  note:        { icon: '📜', name: 'Torn note',   blurb: '“The safe keeps the lighthouse year — but only as a mirror sees it.”' },
  screwdriver: { icon: '🪛', name: 'Screwdriver', blurb: 'Flat-head, well worn. Panels fear it.' },
  ironKey:     { icon: '🔑', name: 'Iron key',    blurb: 'Heavy, cold, unmistakably a door key.' },
  battery:     { icon: '🔋', name: 'Battery',     blurb: 'A fat 9-volt, still holding a charge.' },
  safeNote:    { icon: '✉️', name: 'Sealed note', blurb: '“Last lock: add the hour the clock stopped to the lighthouse year. Then turn the iron key.”' },
};

export function freshState() {
  return {
    drawerOpen: false, tookDrawerItems: false,
    cabinetOpen: false, tookScrewdriver: false,
    safeOpen: false, tookSafeItems: false,
    panelOpened: false, panelPowered: false, doorCodeDone: false, doorOpen: false,
    inventory: [], selected: null,
    hintsUsed: 0, startedAt: Date.now(),
  };
}

/** Which objective line to show, derived from progress — never spoils the next answer. */
export function currentObjective(state) {
  if (state.doorOpen) return '🌅 Free.';
  if (state.doorCodeDone) return 'Objective: turn the iron key';
  if (state.panelPowered) return 'Objective: the door panel wants a 4-digit code';
  if (state.panelOpened) return 'Objective: the panel needs power';
  if (state.safeOpen) return 'Objective: deal with the door panel';
  if (state.cabinetOpen) return 'Objective: open the floor safe';
  if (state.drawerOpen) return 'Objective: use what the drawer gave you';
  return 'Objective: open the desk drawer';
}

/** Tiered hints: each press reveals a little more about the current blocker. */
const HINTS = [
  { when: (s) => !s.drawerOpen, tiers: [
    'The drawer keypad wants four digits. Something in this room froze at a very specific moment…',
    'Look at the wall clock, then the calendar. The day it all stopped — at what time?',
    'The clock stopped at 7:42. Four digits: 0742.'] },
  { when: (s) => s.drawerOpen && !s.cabinetOpen, tiers: [
    'Read the torn note in your inventory. And that brass key must fit something with a glass front.',
    'Click the brass key to select it, then click the bookshelf cabinet.'] },
  { when: (s) => s.cabinetOpen && !s.safeOpen, tiers: [
    'The safe dial wants four numbers. The note mentions a year, seen in a mirror.',
    'The painting plaque says EST. 1893. A mirror reverses it: 3981. Spin the dial, click Set for each digit.'] },
  { when: (s) => s.safeOpen && !s.panelPowered, tiers: [
    'The door panel is dead. Panels come off with tools, and dead things want batteries.',
    'Select the screwdriver and click the door; then select the battery and click the door again.'] },
  { when: (s) => s.panelPowered && !s.doorCodeDone, tiers: [
    'Read the sealed note from the safe. It combines two numbers you already know.',
    'Lighthouse year 1893 + the hour the clock stopped, 7, equals 1900.'] },
  { when: (s) => s.doorCodeDone && !s.doorOpen, tiers: [
    'One lock left, and it is the honest kind: select the iron key and click the door.'] },
];

const hintTierByStage = new Map();
export function nextHint(state) {
  const stage = HINTS.findIndex((h) => h.when(state));
  if (stage === -1) return 'You are already out. Breathe the dawn air.';
  const tier = Math.min(hintTierByStage.get(stage) ?? 0, HINTS[stage].tiers.length - 1);
  hintTierByStage.set(stage, tier + 1);
  state.hintsUsed++;
  return HINTS[stage].tiers[tier];
}
export function resetHints() { hintTierByStage.clear(); }
