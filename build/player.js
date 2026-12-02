const SYSTEMS = {
  nes: { label: 'Nintendo Entertainment System', core: 'nes' },
  n64: { label: 'Nintendo 64', core: 'n64' },
  nds: { label: 'Nintendo DS', core: 'nds' },
  snes: { label: 'Super Nintendo', core: 'snes' },
  gba: { label: 'Game Boy Advance', core: 'gba' },
  gb: { label: 'Game Boy', core: 'gb' },
  genesis: { label: 'Sega Genesis', core: 'segaMD' },
};
const params = new URLSearchParams(location.search);
const gameId = params.get('game');
const base = document.baseURI;

function stableGameId(id) {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) & 0x7fffffff;
}

function showError(message) {
  document.querySelector('#game-title').textContent = 'Game could not be opened';
  document.querySelector('#game-system').textContent = 'ROMIO PLAYER';
  document.querySelector('#emulator').innerHTML = `<div class="boot-message"><span class="boot-mark">!</span><p>${message}</p></div>`;
}

const gameList = Array.isArray(window.ROMIO_GAMES)
  ? Promise.resolve(window.ROMIO_GAMES)
  : fetch(new URL('roms/index.json', base)).then((response) => { if (!response.ok) throw new Error(); return response.json(); });

gameList
  .then((data) => {
    const games = Array.isArray(data) ? data : data.games || [];
    const game = games.find((item) => item.id === gameId);
    if (!game || !SYSTEMS[game.system]) throw new Error();
    const system = SYSTEMS[game.system];
    document.title = `${game.title} — Romio`;
    document.querySelector('#game-title').textContent = game.title;
    document.querySelector('#game-system').textContent = system.label.toUpperCase();

    window.EJS_player = '#emulator';
    window.EJS_gameUrl = new URL(game.rom, base).href;
    window.EJS_gameName = game.id;
    window.EJS_gameID = stableGameId(game.id);
    window.EJS_core = system.core;
    window.EJS_pathtodata = 'https://cdn.emulatorjs.org/stable/data/';
    window.EJS_color = '#c4ef63';
    window.EJS_startOnLoaded = true;
    window.EJS_fixedSaveInterval = 15000;
    window.EJS_defaultOptions = { 'save-state-location': 'browser' };
    window.EJS_defaultControls = {
      0: {
        0: { value: 'z', value2: 'BUTTON_2' },
        1: { value: 'a', value2: 'BUTTON_4' },
        2: { value: 'shift', value2: 'SELECT' },
        3: { value: 'enter', value2: 'START' },
        4: { value: 'up arrow', value2: 'DPAD_UP' },
        5: { value: 'down arrow', value2: 'DPAD_DOWN' },
        6: { value: 'left arrow', value2: 'DPAD_LEFT' },
        7: { value: 'right arrow', value2: 'DPAD_RIGHT' },
        8: { value: 'x', value2: 'BUTTON_1' },
        9: { value: 's', value2: 'BUTTON_3' },
        10: { value: 'q', value2: 'LEFT_TOP_SHOULDER' },
        11: { value: 'e', value2: 'RIGHT_TOP_SHOULDER' },
        12: { value: '1', value2: 'LEFT_BOTTOM_SHOULDER' },
        13: { value: '2', value2: 'RIGHT_BOTTOM_SHOULDER' },
        16: { value: 'd', value2: 'LEFT_STICK_X:+1' },
        17: { value: 'a', value2: 'LEFT_STICK_X:-1' },
        18: { value: 's', value2: 'LEFT_STICK_Y:+1' },
        19: { value: 'w', value2: 'LEFT_STICK_Y:-1' },
        20: { value: 'l', value2: 'RIGHT_STICK_X:+1' },
        21: { value: 'j', value2: 'RIGHT_STICK_X:-1' },
        22: { value: 'k', value2: 'RIGHT_STICK_Y:+1' },
        23: { value: 'i', value2: 'RIGHT_STICK_Y:-1' },
      },
      1: {},
      2: {},
      3: {},
    };
    window.EJS_Buttons = {
      gamepad: { visible: true, displayName: 'Touch Controls' },
    };
    window.EJS_onGameStart = () => {
      const n64Guide = document.querySelectorAll('.n64-key-guide');
      n64Guide.forEach((item) => { item.hidden = system.core !== 'n64'; });
    };
    const loader = document.createElement('script');
    loader.src = `${window.EJS_pathtodata}loader.js`;
    loader.onerror = () => showError('The emulator could not load. Check your connection and try again.');
    document.body.appendChild(loader);
  })
  .catch(() => showError('We could not find that game in the library. Head back and choose another one.'));
