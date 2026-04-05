/* =========================================================
   POKEMON EXPLORER — GENERATION SECTION (Section 3)
   ========================================================= */

var _currentGenPokemon = [];
var _genOffset = 0;
var BATCH_SIZE = 30;

var GEN_INFO = {
  1: { region: 'Kanto', years: '1996–1999' },
  2: { region: 'Johto', years: '1999–2002' },
  3: { region: 'Hoenn', years: '2002–2006' },
  4: { region: 'Sinnoh', years: '2006–2009' },
  5: { region: 'Unova', years: '2010–2013' },
  6: { region: 'Kalos', years: '2013–2016' },
  7: { region: 'Alola', years: '2016–2019' },
  8: { region: 'Galar', years: '2019–2022' },
  9: { region: 'Paldea', years: '2022–present' }
};

function showGenError(msg) {
  var el = document.getElementById('gen-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideGenError() {
  document.getElementById('gen-error').classList.add('hidden');
}

window.loadGeneration = async function (genNum) {
  hideGenError();

  // Update active tab
  document.querySelectorAll('.gen-tab').forEach(function (btn) {
    btn.classList.remove('active');
  });
  var activeTab = document.querySelector('[data-gen="' + genNum + '"]');
  if (activeTab) activeTab.classList.add('active');

  showLoading();
  try {
    var data = await window.PokeAPI.getGeneration(genNum);

    // Sort species by their national Pokedex ID
    var species = (data.pokemon_species || []).map(function (s) {
      return { name: s.name, id: window.PokeAPI.idFromUrl(s.url) };
    });
    species.sort(function (a, b) { return a.id - b.id; });

    _currentGenPokemon = species;
    _genOffset = 0;

    // Gen info banner
    var info = GEN_INFO[genNum] || {};
    document.getElementById('gen-info').textContent =
      (info.region ? info.region + ' — ' : '') +
      species.length + ' Pokemon' +
      (info.years ? ' (' + info.years + ')' : '');

    // Clear grid and render first batch
    document.getElementById('gen-grid').innerHTML = '';
    document.getElementById('load-more-btn').classList.add('hidden');
    renderNextBatch();
  } catch (e) {
    showGenError('Could not load that generation. Check your internet!');
  } finally {
    hideLoading();
  }
};

window.loadMoreGeneration = function () {
  renderNextBatch();
};

function renderNextBatch() {
  var grid = document.getElementById('gen-grid');
  var batch = _currentGenPokemon.slice(_genOffset, _genOffset + BATCH_SIZE);
  _genOffset += BATCH_SIZE;

  batch.forEach(function (pokemon) {
    var card = document.createElement('div');
    card.className = 'gen-card';
    card.title = pokemon.name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    card.onclick = function () { window.loadPokemon(pokemon.id); };

    var img = document.createElement('img');
    img.src = window.PokeAPI.spriteUrl(pokemon.id);
    img.alt = pokemon.name;
    img.loading = 'lazy';

    var numEl = document.createElement('div');
    numEl.className = 'gen-card-number';
    numEl.textContent = '#' + String(pokemon.id).padStart(4, '0');

    var nameEl = document.createElement('div');
    nameEl.className = 'gen-card-name';
    nameEl.textContent = pokemon.name
      .replace(/-/g, ' ')
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); });

    var speakBtn = window.PokeAPI.createSpeakButton(pokemon.name);
    speakBtn.classList.add('btn-speak--card');

    card.appendChild(img);
    card.appendChild(numEl);
    card.appendChild(nameEl);
    card.appendChild(speakBtn);
    grid.appendChild(card);
  });

  // Show/hide Load More button
  var btn = document.getElementById('load-more-btn');
  if (_genOffset < _currentGenPokemon.length) {
    btn.classList.remove('hidden');
  } else {
    btn.classList.add('hidden');
  }
}
