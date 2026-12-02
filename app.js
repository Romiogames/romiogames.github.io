const SYSTEMS = {
  nes: { label: 'NES', core: 'nes', color: '#f0784d', extensions: ['.nes'] },
  n64: { label: 'Nintendo 64', core: 'n64', color: '#6c8ece', extensions: ['.n64', '.z64', '.v64'] },
  nds: { label: 'Nintendo DS', core: 'nds', color: '#b17bb4', extensions: ['.nds'] },
  snes: { label: 'SNES', core: 'snes', color: '#947dc8', extensions: ['.sfc', '.smc'] },
  gba: { label: 'Game Boy Advance', core: 'gba', color: '#79a77b', extensions: ['.gba'] },
  gb: { label: 'Game Boy', core: 'gb', color: '#9fa751', extensions: ['.gb', '.gbc'] },
  genesis: { label: 'Sega Genesis', core: 'segaMD', color: '#d18a55', extensions: ['.md', '.gen', '.bin'] },
};
const grid = document.querySelector('#game-grid');
const filters = document.querySelector('#system-filters');
const search = document.querySelector('#search');
let games = [];
let selectedSystem = 'all';

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function renderFilters() {
  const used = [...new Set(games.map((game) => game.system))];
  const choices = [['all', 'ALL GAMES'], ...used.map((system) => [system, SYSTEMS[system]?.label || system.toUpperCase()])];
  filters.innerHTML = choices.map(([id, label]) => `<button class="filter ${selectedSystem === id ? 'active' : ''}" data-system="${escapeHTML(id)}">${escapeHTML(label.toUpperCase())}</button>`).join('');
  filters.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => {
    selectedSystem = button.dataset.system;
    renderFilters();
    renderGames();
  }));
}

function card(game) {
  const system = SYSTEMS[game.system] || { label: game.system.toUpperCase() };
  const artwork = game.cover
    ? `<img src="${escapeHTML(game.cover)}" alt="${escapeHTML(game.title)} cover" loading="lazy" onerror="this.remove();this.parentElement.classList.add('no-cover')" />`
    : `<div class="cover-fallback"><span>${escapeHTML(system.label.toUpperCase())}</span><strong>${escapeHTML(game.title)}</strong></div>`;
  return `<a class="game-card" href="player.html?game=${encodeURIComponent(game.id)}" aria-label="Play ${escapeHTML(game.title)}">
    <div class="game-art ${game.cover ? '' : 'no-cover'}">${artwork}<span class="play-pill" aria-hidden="true">▶</span></div>
    <div class="game-info"><h3>${escapeHTML(game.title)}</h3><span class="game-system">${escapeHTML(system.label)}</span></div>
  </a>`;
}

function renderGames() {
  const query = search.value.trim().toLowerCase();
  const visible = games.filter((game) => (selectedSystem === 'all' || game.system === selectedSystem) && game.title.toLowerCase().includes(query));
  grid.innerHTML = visible.map(card).join('');
  document.querySelector('#game-count').textContent = String(games.length).padStart(2, '0');
  document.querySelector('#empty-state').hidden = games.length > 0 || query.length > 0;
  document.querySelector('#empty-state').style.display = games.length > 0 || query.length > 0 ? 'none' : 'block';
  if (!visible.length && games.length) grid.innerHTML = '<p class="no-results">No games match that search.</p>';
}

const gameList = Array.isArray(window.ROMIO_GAMES)
  ? Promise.resolve(window.ROMIO_GAMES)
  : fetch(new URL('roms/index.json', document.baseURI)).then((response) => {
      if (!response.ok) throw new Error('The game index could not be loaded.');
      return response.json();
    });

gameList
  .then((data) => {
    games = (Array.isArray(data) ? data : data.games || []).filter((game) => game.id && game.title && game.rom && game.system && SYSTEMS[game.system]);
    renderFilters();
    renderGames();
  })
  .catch(() => {
    document.querySelector('#game-count').textContent = '—';
    document.querySelector('#empty-state').hidden = false;
    document.querySelector('#empty-state').style.display = 'block';
  });

search.addEventListener('input', renderGames);
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); search.focus();
  }
});
