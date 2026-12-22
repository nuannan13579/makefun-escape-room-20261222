// main.js — input, zoom panels (keypad / dial / notes), inventory, hints, victory,
// and ?shot= states used only to photograph the real game for screenshots.
import { drawRoom, HOTSPOTS } from './scene.js';
import { CODES, ITEMS, freshState, currentObjective, nextHint, resetHints } from './puzzles.js';
import { sfx, setSoundEnabled, isSoundEnabled } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const messageEl = document.getElementById('message');
const objectiveEl = document.getElementById('objective');
const inventoryEl = document.getElementById('inventory');
const toastEl = document.getElementById('toast');
const zoomEl = document.getElementById('zoom');
const zoomTitle = document.getElementById('zoomTitle');
const zoomBody = document.getElementById('zoomBody');

let state = freshState();
let hoverId = null;
let zoomKind = null; // 'drawer' | 'safe' | 'door' | 'note' | 'painting' | 'clock' | ...
let toastTimer = 0;

function say(text) { messageEl.textContent = text; }
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

/* ------------------------------- inventory ------------------------------- */
function renderInventory(popId = null) {
  inventoryEl.innerHTML = '';
  const slots = Math.max(6, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = state.inventory[i];
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (id ? ' filled' : '')
      + (id && state.selected === id ? ' selected' : '')
      + (id && id === popId ? ' pop-in' : '');
    if (id) {
      slot.innerHTML = `<span class="icon">${ITEMS[id].icon}</span><span>${ITEMS[id].name}</span>`;
      slot.title = ITEMS[id].blurb;
      slot.addEventListener('click', () => selectItem(id));
    } else {
      slot.innerHTML = '<span class="icon" style="opacity:.25">·</span><span>empty</span>';
    }
    inventoryEl.appendChild(slot);
  }
  objectiveEl.textContent = currentObjective(state);
}

function giveItem(id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  renderInventory(id);
  sfx.pickup();
  toast(`${ITEMS[id].icon} Got: ${ITEMS[id].name}`);
}

function selectItem(id) {
  if (id === 'note' || id === 'safeNote') { openNoteZoom(id); return; }
  state.selected = state.selected === id ? null : id;
  sfx.click();
  say(state.selected
    ? `${ITEMS[id].icon} ${ITEMS[id].name} in hand. ${ITEMS[id].blurb} Now click where it belongs.`
    : 'Put it back in your pocket.');
  renderInventory();
}

/* -------------------------------- zoom panels -------------------------------- */
function openZoom(kind, title, bodyHTML) {
  zoomKind = kind;
  zoomTitle.textContent = title;
  zoomBody.innerHTML = bodyHTML;
  zoomEl.hidden = false;
}
function closeZoom() { zoomEl.hidden = true; zoomKind = null; }
document.getElementById('zoomClose').addEventListener('click', () => { sfx.click(); closeZoom(); });
zoomEl.addEventListener('click', (e) => { if (e.target === zoomEl) closeZoom(); });

function openNoteZoom(id) {
  sfx.paper();
  openZoom('note', `${ITEMS[id].icon} ${ITEMS[id].name}`,
    `<div class="note-paper">${ITEMS[id].blurb.replace(/[“”]/g, '')}</div>
     <p>The handwriting is the clockmaker's — careful, pleased with itself.</p>`);
}

function openPaintingZoom() {
  sfx.click();
  openZoom('painting', '🖼️ The Lighthouse',
    `<p>Oil on canvas: a red-and-white lighthouse at dusk, beam sweeping a copper sea.
     Someone loved this place enough to paint it twice — the varnish is doubled at the lamp.</p>
     <p>Below the frame, a brass plaque, polished bright by thumbs:</p>
     <span class="plaque">EST. 1893</span>`);
}

function openClockZoom() {
  sfx.click();
  openZoom('clock', '🕰️ The Stopped Clock',
    `<p>The pendulum hangs mid-swing, frozen. Dust lies undisturbed on the case —
     nobody has wound this clock in a long time.</p>
     <p>Its hands stopped at <strong style="color:#ffd98a">7:42</strong> and never moved again.</p>`);
}

/* Keypad panel, shared by the drawer lock and the door panel. */
let keypadEntry = '';
let keypadTarget = null; // 'drawer' | 'door'
function openKeypad(target) {
  keypadTarget = target;
  keypadEntry = '';
  const isDrawer = target === 'drawer';
  openZoom(target, isDrawer ? '🔒 Desk Drawer — Keypad' : '🔒 Door Panel — Code',
    `<p>${isDrawer
        ? 'Four digits. The little green display waits, patient as the clockmaker.'
        : 'The panel hums with fresh power. Four digits, and the last lock is only iron.'}</p>
     <div class="code-display" id="codeDisplay">_ _ _ _</div>
     <div class="keypad" id="keypadGrid"></div>`);
  const grid = document.getElementById('keypadGrid');
  for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '⏎']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = key;
    if (key === '⌫' || key === '⏎') btn.className = 'wide';
    btn.addEventListener('click', () => pressKey(key));
    grid.appendChild(btn);
  }
  paintKeypad();
}
function paintKeypad(cls = '') {
  const disp = document.getElementById('codeDisplay');
  if (!disp) return;
  disp.className = 'code-display ' + cls;
  disp.textContent = (keypadEntry.padEnd(4, '_')).split('').join(' ');
}
function pressKey(key) {
  if (key === '⌫') { keypadEntry = keypadEntry.slice(0, -1); sfx.click(); paintKeypad(); return; }
  if (key === '⏎') { submitKeypad(); return; }
  if (keypadEntry.length >= 4) return;
  keypadEntry += key;
  sfx.keypadBeep();
  paintKeypad();
  if (keypadEntry.length === 4) setTimeout(submitKeypad, 260);
}
function submitKeypad() {
  if (keypadEntry.length < 4) { say('Four digits — the display is still waiting.'); return; }
  const correct = keypadTarget === 'drawer' ? CODES.drawer : CODES.door;
  if (keypadEntry !== correct) {
    sfx.denied();
    paintKeypad('denied');
    say(keypadTarget === 'drawer'
      ? '✖ Denied. The drawer stays smug. The answer is somewhere in plain sight…'
      : '✖ Denied. The panel buzzes. Two numbers you know, combined the way the note said…');
    keypadEntry = '';
    setTimeout(() => paintKeypad(), 650);
    return;
  }
  paintKeypad('granted');
  sfx.lockOpen();
  const target = keypadTarget;
  setTimeout(() => {
    closeZoom();
    if (target === 'drawer') unlockDrawer();
    else unlockDoorCode();
  }, 620);
}
function unlockDrawer() {
  state.drawerOpen = true;
  state.tookDrawerItems = true;
  say('✓ Click — the drawer slides open. Inside: a small brass key and a torn note. Both are yours now.');
  giveItem('brassKey');
  setTimeout(() => giveItem('note'), 350);
}
function unlockDoorCode() {
  state.doorCodeDone = true;
  say('✓ The panel chirps green and the electronic bolt retracts. One honest iron lock remains — the iron key, please.');
  renderInventory();
}

/* Safe dial panel: spin to a digit, Set it, four times. */
let dialValue = 0;
let dialEntry = [];
function openDial() {
  dialValue = 0;
  dialEntry = [];
  openZoom('safe', '🔒 Floor Safe — Dial',
    `<p>Spin the dial with the arrows (or ← →), then <strong>Set</strong> each digit.
     Four numbers stand between you and whatever the clockmaker hid.</p>
     <div class="dial-pointer"></div>
     <div class="dial-wrap">
       <button class="dial-arrow" id="dialLeft" type="button" aria-label="Turn left">◀</button>
       <div id="dialFace"><div class="hub"></div></div>
       <button class="dial-arrow" id="dialRight" type="button" aria-label="Turn right">▶</button>
     </div>
     <div class="dial-slots" id="dialSlots"></div>
     <button id="dialSet" type="button" style="font-size:19px;padding:10px 34px">Set digit</button>`);
  const face = document.getElementById('dialFace');
  for (let d = 0; d < 10; d++) {
    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.textContent = d;
    const a = (d / 10) * Math.PI * 2 - Math.PI / 2;
    tick.style.transform = `translate(${Math.cos(a) * 72 - 6}px, ${Math.sin(a) * 72 - 12}px)`;
    face.appendChild(tick);
  }
  document.getElementById('dialLeft').addEventListener('click', () => spinDial(-1));
  document.getElementById('dialRight').addEventListener('click', () => spinDial(1));
  document.getElementById('dialSet').addEventListener('click', setDialDigit);
  paintDial();
}
function spinDial(dir) {
  dialValue = (dialValue + dir + 10) % 10;
  sfx.dialTick();
  paintDial();
}
function paintDial() {
  const face = document.getElementById('dialFace');
  if (face) face.style.transform = `rotate(${-dialValue * 36}deg)`;
  const slots = document.getElementById('dialSlots');
  if (slots) {
    slots.innerHTML = [0, 1, 2, 3].map((i) =>
      `<span class="${i === dialEntry.length ? 'current' : ''}">${dialEntry[i] ?? (i === dialEntry.length ? dialValue : '·')}</span>`).join('');
  }
}
function setDialDigit() {
  dialEntry.push(String(dialValue));
  sfx.click();
  paintDial();
  if (dialEntry.length < 4) return;
  if (dialEntry.join('') === CODES.safe) {
    sfx.lockOpen();
    setTimeout(() => { closeZoom(); unlockSafe(); }, 500);
  } else {
    sfx.denied();
    say('✖ The dial spins back with a sad whirr. Wrong combination — the note and the plaque hold the truth.');
    dialEntry = [];
    setTimeout(paintDial, 500);
  }
}
function unlockSafe() {
  state.safeOpen = true;
  state.tookSafeItems = true;
  say('✓ The safe door swings wide: a heavy iron key, a fat battery, and a sealed note. All yours.');
  giveItem('ironKey');
  setTimeout(() => giveItem('battery'), 300);
  setTimeout(() => giveItem('safeNote'), 600);
}

/* ------------------------------ room interactions ------------------------------ */
function useSelectedOn(spotId) {
  const item = state.selected;
  if (!item) return false;
  if (spotId === 'shelf' && item === 'brassKey' && !state.cabinetOpen) {
    state.cabinetOpen = true;
    state.tookScrewdriver = true;
    state.selected = null;
    sfx.lockOpen();
    say('✓ The brass key turns sweetly. Behind the glass, among the curios: a screwdriver. Taken.');
    giveItem('screwdriver');
    return true;
  }
  if (spotId === 'door' && item === 'screwdriver' && !state.panelOpened) {
    state.panelOpened = true;
    state.selected = null;
    sfx.creak();
    say('Four screws, one sigh of dust. The door panel hangs open, wires waiting for power — it wants a battery.');
    renderInventory();
    return true;
  }
  if (spotId === 'door' && item === 'battery' && state.panelOpened && !state.panelPowered) {
    state.panelPowered = true;
    state.selected = null;
    sfx.powerOn();
    say('✓ The battery clicks home and the panel wakes green: READY. Click the door to enter the final code.');
    renderInventory();
    return true;
  }
  if (spotId === 'door' && item === 'ironKey' && state.doorCodeDone && !state.doorOpen) {
    escapeRoom();
    return true;
  }
  say(`The ${ITEMS[item].name.toLowerCase()} does nothing there. Think about what each lock is asking for.`);
  sfx.denied();
  return true;
}

function clickSpot(id) {
  if (useSelectedOn(id)) return;
  switch (id) {
    case 'window':
      sfx.click();
      say('🌙 Moonlight, rooftops, one lit window across the street. The latch is painted shut — this way out is a lie.');
      break;
    case 'painting': openPaintingZoom(); break;
    case 'clock': openClockZoom(); break;
    case 'calendar':
      sfx.paper();
      say('📅 October, the 14th circled three times in red: “the day it all stopped.” Whatever happened, it happened then.');
      break;
    case 'desk':
      if (!state.drawerOpen) { sfx.click(); openKeypad('drawer'); }
      else say('The drawer hangs open, empty but for dust and a faint smell of cedar.');
      break;
    case 'shelf':
      if (!state.cabinetOpen) {
        sfx.click();
        say('🔒 A glass cabinet of curios — hourglass, globe, a great brass gear — and a screwdriver. The little lock wants a small brass key.');
      } else say('The cabinet stands open. The hourglass sand, you notice, has also stopped mid-fall.');
      break;
    case 'safe':
      if (!state.safeOpen) { sfx.click(); openDial(); }
      else say('The safe gapes, empty. The clockmaker hid tools, not treasure — he wanted out too.');
      break;
    case 'door':
      if (state.doorOpen) break;
      if (!state.panelOpened) {
        sfx.denied();
        say('🔒🔒🔒 Three locks: an electronic panel (dark — no power), and below it an honest iron keyhole. The panel cover is screwed shut.');
      } else if (!state.panelPowered) {
        sfx.click();
        say('The open panel waits, wires bare. It needs a battery before it will listen to any code.');
      } else if (!state.doorCodeDone) {
        sfx.click(); openKeypad('door');
      } else {
        sfx.click();
        say('The electronic bolt is back. Select the iron key and click the door — dawn is on the other side.');
      }
      break;
  }
}

function escapeRoom() {
  state.doorOpen = true;
  state.selected = null;
  sfx.lockOpen();
  setTimeout(() => sfx.creak(), 350);
  setTimeout(() => sfx.victory(), 800);
  renderInventory();
  const mins = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  document.getElementById('victoryText').textContent =
    'The iron key turns, the door swings wide, and October dawn pours in. ' +
    'Behind you, very faintly, a pendulum begins to swing again.';
  document.getElementById('victoryStats').textContent =
    `Escaped in about ${mins} minute${mins === 1 ? '' : 's'} · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used · the cat slept through all of it.`;
  setTimeout(() => { document.getElementById('victory').hidden = false; }, 900);
  say('🌅 The door is open. You are free.');
}

/* --------------------------------- wiring --------------------------------- */
function spotAt(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (1280 / rect.width);
  const py = (event.clientY - rect.top) * (720 / rect.height);
  return HOTSPOTS.find((s) => px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h)?.id ?? null;
}
canvas.addEventListener('mousemove', (e) => { hoverId = spotAt(e); canvas.style.cursor = hoverId ? 'pointer' : 'default'; });
canvas.addEventListener('mouseleave', () => { hoverId = null; });
canvas.addEventListener('click', (e) => { const id = spotAt(e); if (id) clickSpot(id); });

document.getElementById('hintBtn').addEventListener('click', () => { sfx.click(); say('💡 ' + nextHint(state)); });
document.getElementById('soundBtn').addEventListener('click', (e) => {
  setSoundEnabled(!isSoundEnabled());
  e.target.textContent = isSoundEnabled() ? '🔊 Sound on' : '🔇 Sound off';
  if (isSoundEnabled()) sfx.click();
});
function restart() {
  state = freshState();
  resetHints();
  closeZoom();
  document.getElementById('victory').hidden = true;
  renderInventory();
  say('The door clicks shut behind you. The wall clock has stopped — and nothing in this room is decoration.');
}
document.getElementById('restartBtn').addEventListener('click', () => { sfx.click(); restart(); });
document.getElementById('playAgainBtn').addEventListener('click', () => { sfx.click(); restart(); });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeZoom(); return; }
  if (e.key === 'h' || e.key === 'H') { say('💡 ' + nextHint(state)); return; }
  if (zoomEl.hidden) return;
  if (zoomKind === 'drawer' || zoomKind === 'door') {
    if (/^[0-9]$/.test(e.key)) pressKey(e.key);
    else if (e.key === 'Backspace') pressKey('⌫');
    else if (e.key === 'Enter') pressKey('⏎');
  } else if (zoomKind === 'safe') {
    if (e.key === 'ArrowLeft') spinDial(-1);
    else if (e.key === 'ArrowRight') spinDial(1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDialDigit(); }
  }
});

/* ------------------------- screenshot states (?shot=) -------------------------
   Photographing the real game: each shot presets a reachable mid-game state. */
function applyShot(shot) {
  if (shot === 'cover') {
    state.drawerOpen = true; state.tookDrawerItems = true;
    state.inventory = ['brassKey', 'note'];
    say('✓ The drawer gave up a brass key and a torn note. Two locks remain: the dial safe and the triple-locked door.');
  } else if (shot === 'keypad') {
    openKeypad('drawer');
    keypadEntry = '07';
    paintKeypad();
    say('The drawer keypad wants four digits. Something in this room froze at a very specific moment…');
  } else if (shot === 'safe') {
    state.drawerOpen = true; state.tookDrawerItems = true;
    state.cabinetOpen = true; state.tookScrewdriver = true;
    state.inventory = ['brassKey', 'note', 'screwdriver'];
    openDial();
    dialValue = 3; dialEntry = [];
    paintDial();
    say('“The safe keeps the lighthouse year — but only as a mirror sees it.”');
  } else if (shot === 'win') {
    state.drawerOpen = true; state.tookDrawerItems = true;
    state.cabinetOpen = true; state.tookScrewdriver = true;
    state.safeOpen = true; state.tookSafeItems = true;
    state.panelOpened = true; state.panelPowered = true; state.doorCodeDone = true;
    state.inventory = ['brassKey', 'note', 'screwdriver', 'ironKey', 'battery', 'safeNote'];
    state.hintsUsed = 1;
    escapeRoom();
    document.getElementById('victory').hidden = false;
  }
  renderInventory();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot); else renderInventory();

(function frame(t) {
  drawRoom(ctx, state, hoverId, t);
  requestAnimationFrame(frame);
})(0);
