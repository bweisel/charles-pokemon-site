/* =========================================================
   POKEMON EXPLORER — COLORS SECTION (Section 4)
   ========================================================= */

var COLOR_HEX = {
  red:    '#FF5959',
  blue:   '#6890F0',
  yellow: '#F8D030',
  green:  '#78C850',
  purple: '#A040A0',
  pink:   '#EE99AC',
  brown:  '#B8860B',
  gray:   '#888888',
  white:  '#dddddd',
  black:  '#444444'
};

var COLOR_TEXT = {
  yellow: '#333',
  white:  '#333'
};

var COLORS = ['red', 'blue', 'yellow', 'green', 'purple', 'pink', 'brown', 'gray', 'white', 'black'];
var COLOR_BATCH_SIZE = 30;

var _colorSpecies = [];
var _colorBatchOffset = 0;

async function loadColor(colorName) {
  document.querySelectorAll('.color-swatch').forEach(function (b) {
    b.classList.toggle('active', b.dataset.color === colorName);
  });

  showLoading();
  document.getElementById('color-grid').innerHTML = '';
  document.getElementById('color-load-more-btn').classList.add('hidden');
  document.getElementById('color-error').classList.add('hidden');

  try {
    var data = await window.PokeAPI.getColor(colorName);
    _colorSpecies = data.pokemon_species.slice().sort(function (a, b) {
      return window.PokeAPI.idFromUrl(a.url) - window.PokeAPI.idFromUrl(b.url);
    });
    _colorBatchOffset = 0;
    renderColorBatch();
  } catch (e) {
    var err = document.getElementById('color-error');
    err.textContent = 'Could not load that color. Try again!';
    err.classList.remove('hidden');
  } finally {
    hideLoading();
  }
}

function renderColorBatch() {
  var grid = document.getElementById('color-grid');
  var batch = _colorSpecies.slice(_colorBatchOffset, _colorBatchOffset + COLOR_BATCH_SIZE);

  batch.forEach(function (species) {
    var id = window.PokeAPI.idFromUrl(species.url);
    var card = document.createElement('div');
    card.className = 'gen-card';
    card.onclick = function () { window.loadPokemon(id); };
    card.innerHTML =
      '<img src="' + window.PokeAPI.spriteUrl(id) + '" alt="' + species.name + '" loading="lazy">' +
      '<div class="gen-card-number">#' + String(id).padStart(4, '0') + '</div>' +
      '<div class="gen-card-name">' + species.name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }) + '</div>';
    var speakBtn = window.PokeAPI.createSpeakButton(species.name);
    speakBtn.classList.add('btn-speak--card');
    card.appendChild(speakBtn);
    grid.appendChild(card);
  });

  _colorBatchOffset += batch.length;

  var btn = document.getElementById('color-load-more-btn');
  if (_colorBatchOffset < _colorSpecies.length) {
    btn.classList.remove('hidden');
  } else {
    btn.classList.add('hidden');
  }
}

window.loadMoreColor = function () {
  renderColorBatch();
};

document.addEventListener('DOMContentLoaded', function () {
  var container = document.getElementById('color-swatches');
  COLORS.forEach(function (color) {
    var btn = document.createElement('button');
    btn.className = 'color-swatch';
    btn.dataset.color = color;
    btn.style.background = COLOR_HEX[color];
    btn.style.color = COLOR_TEXT[color] || '#fff';
    btn.textContent = color;
    btn.onclick = function () { loadColor(color); };
    container.appendChild(btn);
  });
});
