/* =========================================================
   POKEMON EXPLORER — GLOBAL SEARCH BAR
   Autocomplete search by name or Pokedex number. The name
   list is fetched once on first focus and filtered locally.
   ========================================================= */

(function () {
  var MAX_RESULTS = 8;

  var _list = null;       // [{ name, id }] once loaded
  var _loading = false;
  var _activeIndex = -1;  // keyboard-highlighted suggestion
  var _results = [];      // currently rendered suggestions

  var input = document.getElementById('global-search-input');
  var dropdown = document.getElementById('search-suggestions');

  function formatName(name) {
    return name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function ensureList() {
    if (_list || _loading) return;
    _loading = true;
    window.PokeAPI.getAllPokemon().then(function (list) {
      _list = list;
      _loading = false;
      refresh(); // user may have typed while the list was loading
    }).catch(function () {
      _loading = false;
    });
  }

  function findMatches(query) {
    // Numeric query: match by Pokedex number
    if (/^\d+$/.test(query)) {
      var id = parseInt(query, 10);
      return _list.filter(function (p) {
        return p.id === id || String(p.id).indexOf(query) === 0;
      }).slice(0, MAX_RESULTS);
    }

    var q = query.toLowerCase().replace(/\s+/g, '-');
    var starts = [], contains = [];
    for (var i = 0; i < _list.length; i++) {
      var p = _list[i];
      var pos = p.name.indexOf(q);
      if (pos === 0) starts.push(p);
      else if (pos > 0) contains.push(p);
    }
    return starts.concat(contains).slice(0, MAX_RESULTS);
  }

  function hideDropdown() {
    dropdown.classList.add('hidden');
    dropdown.innerHTML = '';
    _results = [];
    _activeIndex = -1;
  }

  function setActive(index) {
    _activeIndex = index;
    var items = dropdown.querySelectorAll('.search-suggestion');
    items.forEach(function (el, i) {
      el.classList.toggle('active', i === index);
      if (i === index) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function select(p) {
    input.value = formatName(p.name);
    hideDropdown();
    input.blur();
    window.loadPokemon(p.id);
  }

  function refresh() {
    var query = input.value.trim();
    if (!query) { hideDropdown(); return; }
    if (!_list) { ensureList(); return; }

    _results = findMatches(query);
    _activeIndex = -1;
    dropdown.innerHTML = '';

    if (!_results.length) {
      var empty = document.createElement('div');
      empty.className = 'search-empty';
      empty.textContent = 'No Pokemon found!';
      dropdown.appendChild(empty);
      dropdown.classList.remove('hidden');
      return;
    }

    _results.forEach(function (p, i) {
      var item = document.createElement('div');
      item.className = 'search-suggestion';
      item.setAttribute('role', 'option');

      var img = document.createElement('img');
      img.src = window.PokeAPI.spriteUrl(p.id);
      img.alt = '';
      img.loading = 'lazy';

      var num = document.createElement('span');
      num.className = 'search-suggestion-number';
      num.textContent = '#' + String(p.id).padStart(3, '0');

      var name = document.createElement('span');
      name.className = 'search-suggestion-name';
      name.textContent = formatName(p.name);

      item.appendChild(img);
      item.appendChild(num);
      item.appendChild(name);

      // mousedown (not click) so selection wins the race against input blur
      item.addEventListener('mousedown', function (e) {
        e.preventDefault();
        select(p);
      });
      item.addEventListener('mousemove', function () { setActive(i); });

      dropdown.appendChild(item);
    });

    dropdown.classList.remove('hidden');
  }

  input.addEventListener('focus', ensureList);
  input.addEventListener('input', refresh);

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      hideDropdown();
      return;
    }
    if (!_results.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((_activeIndex + 1) % _results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((_activeIndex - 1 + _results.length) % _results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      select(_results[_activeIndex >= 0 ? _activeIndex : 0]);
    }
  });

  // Close the dropdown when clicking anywhere outside the search bar
  document.addEventListener('mousedown', function (e) {
    if (!e.target.closest('.global-search')) hideDropdown();
  });
})();
