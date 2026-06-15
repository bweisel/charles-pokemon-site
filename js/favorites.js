/* =========================================================
   POKEMON EXPLORER — FAVORITES ("My Pokemon")
   Persists a collection of { id, name } to localStorage and
   renders it as a grid. Exposes window.Favorites.
   ========================================================= */

(function () {
  var STORAGE_KEY = 'pokemon-explorer-favorites';

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_favorites));
    } catch (e) {
      // Storage unavailable or full — keep the in-memory list working anyway.
    }
  }

  var _favorites = load(); // [{ id, name }]

  function isFavorite(id) {
    return _favorites.some(function (f) { return f.id === id; });
  }

  function add(id, name) {
    if (isFavorite(id)) return;
    _favorites.push({ id: id, name: name });
    persist();
  }

  function remove(id) {
    _favorites = _favorites.filter(function (f) { return f.id !== id; });
    persist();
  }

  /* Toggle membership; returns the new state (true = now a favorite). */
  function toggle(id, name) {
    if (isFavorite(id)) {
      remove(id);
      return false;
    }
    add(id, name);
    return true;
  }

  function getAll() {
    return _favorites.slice();
  }

  function formatName(name) {
    return name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  /* Reflect the favorites count in the nav button. */
  function updateNavCount() {
    var el = document.getElementById('fav-count');
    if (!el) return;
    var n = _favorites.length;
    el.textContent = n ? '(' + n + ')' : '';
  }

  /* A reusable ☆/★ toggle button bound to one Pokemon.
     Updates its own appearance and live-refreshes the grid when active. */
  function createFavoriteButton(id, name) {
    var btn = document.createElement('button');
    btn.className = 'btn-fav';

    function refresh() {
      var fav = isFavorite(id);
      btn.classList.toggle('active', fav);
      btn.textContent = fav ? '★' : '☆';
      btn.title = fav ? 'Remove from My Pokemon' : 'Add to My Pokemon';
      btn.setAttribute('aria-label', btn.title);
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation(); // don't trigger card navigation
      toggle(id, name);
      refresh();
      updateNavCount();
      if (window._favsActive) renderFavorites();
    });

    refresh();
    return btn;
  }

  /* Render the saved collection into the My Pokemon grid. */
  function renderFavorites() {
    var grid = document.getElementById('fav-grid');
    var empty = document.getElementById('fav-empty');
    if (!grid || !empty) return;

    grid.innerHTML = '';
    var favs = getAll();

    if (!favs.length) {
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    favs.forEach(function (pokemon) {
      var card = document.createElement('div');
      card.className = 'gen-card';
      card.title = formatName(pokemon.name);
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
      nameEl.textContent = formatName(pokemon.name);

      // Remove button in the corner
      var removeBtn = document.createElement('button');
      removeBtn.className = 'fav-remove';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Remove ' + formatName(pokemon.name);
      removeBtn.setAttribute('aria-label', removeBtn.title);
      removeBtn.onclick = function (e) {
        e.stopPropagation();
        remove(pokemon.id);
        updateNavCount();
        renderFavorites();
      };

      var speakBtn = window.PokeAPI.createSpeakButton(pokemon.name);
      speakBtn.classList.add('btn-speak--card');

      card.appendChild(removeBtn);
      card.appendChild(img);
      card.appendChild(numEl);
      card.appendChild(nameEl);
      card.appendChild(speakBtn);
      grid.appendChild(card);
    });
  }

  // Keep nav count in sync on first load.
  document.addEventListener('DOMContentLoaded', updateNavCount);

  window.renderFavorites = renderFavorites;
  window.Favorites = {
    isFavorite: isFavorite,
    toggle: toggle,
    add: add,
    remove: remove,
    getAll: getAll,
    createFavoriteButton: createFavoriteButton,
    updateNavCount: updateNavCount
  };
})();
