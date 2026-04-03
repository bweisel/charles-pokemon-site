/* =========================================================
   POKEMON EXPLORER — RANDOM SECTION (Section 1)
   ========================================================= */

var _currentPokemonSpecies = null; // Saved so "See Evolution" can use it

var STAT_COLORS = {
  hp:              '#FF5959',
  attack:          '#F5AC78',
  defense:         '#FAE078',
  'special-attack':'#9DB7F5',
  'special-defense':'#A7DB8D',
  speed:           '#FA92B2'
};

var STAT_LABELS = {
  hp:              'HP',
  attack:          'Atk',
  defense:         'Def',
  'special-attack':'SpAtk',
  'special-defense':'SpDef',
  speed:           'Speed'
};

function showRandomError(msg) {
  var el = document.getElementById('random-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideRandomError() {
  document.getElementById('random-error').classList.add('hidden');
}

function renderPokemon(data, species) {
  _currentPokemonSpecies = species;
  hideRandomError();

  // Number
  document.getElementById('pokemon-number').textContent = '#' + String(data.id).padStart(4, '0');

  // Name (capitalize)
  document.getElementById('pokemon-name').textContent =
    data.name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });

  // Artwork
  var imgEl = document.getElementById('pokemon-img');
  var artwork = data.sprites &&
    data.sprites.other &&
    data.sprites.other['official-artwork'] &&
    data.sprites.other['official-artwork'].front_default;
  imgEl.src = artwork || (data.sprites && data.sprites.front_default) || '';
  imgEl.alt = data.name;

  // Types
  var typesEl = document.getElementById('pokemon-types');
  typesEl.innerHTML = '';
  (data.types || []).forEach(function (t) {
    var badge = document.createElement('span');
    badge.className = 'type-badge';
    badge.textContent = t.type.name;
    badge.style.background = 'var(--type-' + t.type.name + ', #888)';
    typesEl.appendChild(badge);
  });

  // Height & Weight
  document.getElementById('pokemon-height').textContent = (data.height / 10).toFixed(1) + ' m';
  document.getElementById('pokemon-weight').textContent = (data.weight / 10).toFixed(1) + ' kg';

  // Flavor text
  var flavor = species ? window.PokeAPI.getFlavorText(species) : '';
  document.getElementById('pokemon-flavor').textContent = flavor;

  // Stats
  var statsEl = document.getElementById('pokemon-stats');
  statsEl.innerHTML = '';
  (data.stats || []).forEach(function (s) {
    var name = s.stat.name;
    var val = s.base_stat;
    var pct = Math.round((val / 255) * 100);
    var color = STAT_COLORS[name] || '#aaa';
    var label = STAT_LABELS[name] || name;

    var row = document.createElement('div');
    row.className = 'stat-row';
    row.innerHTML =
      '<span class="stat-label">' + label + '</span>' +
      '<div class="stat-bar-bg"><div class="stat-bar" style="width:' + pct + '%;background:' + color + '"></div></div>' +
      '<span class="stat-value">' + val + '</span>';
    statsEl.appendChild(row);
  });

  // Show card
  document.getElementById('pokemon-card').classList.remove('hidden');

  // Scroll to card on mobile
  if (window.innerWidth <= 600) {
    document.getElementById('pokemon-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

window.loadRandomPokemon = async function () {
  showLoading();
  hideRandomError();
  try {
    var data = await window.PokeAPI.getRandomPokemon();
    var species = await window.PokeAPI.getPokemonSpecies(data.id);
    renderPokemon(data, species);
  } catch (e) {
    showRandomError('Oops! Could not load a Pokemon. Check your internet and try again!');
  } finally {
    hideLoading();
  }
};

window.loadEvolutionFromRandom = async function () {
  if (!_currentPokemonSpecies) return;
  showSection('evolution');
  showLoading();
  try {
    var chainId = window.PokeAPI.evolutionChainId(_currentPokemonSpecies);
    var chainData = await window.PokeAPI.getEvolutionChain(chainId);
    renderEvolutionChain(chainData);
  } catch (e) {
    // handled in evolution section
  } finally {
    hideLoading();
  }
};

// Auto-load a random Pokemon when the page first loads
document.addEventListener('DOMContentLoaded', function () {
  window.loadRandomPokemon();
});
