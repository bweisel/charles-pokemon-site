/* =========================================================
   POKEMON EXPLORER — API LAYER
   All PokeAPI calls live here. Results are cached in-session.
   ========================================================= */

(function () {
  var BASE = 'https://pokeapi.co/api/v2';
  var CACHE = new Map();
  var TOTAL_POKEMON = 1025; // Gen 1–9

  async function fetchJSON(url) {
    if (CACHE.has(url)) return CACHE.get(url);
    var res = await fetch(url);
    if (!res.ok) throw new Error('Request failed: ' + url);
    var data = await res.json();
    CACHE.set(url, data);
    return data;
  }

  async function getPokemon(idOrName) {
    return fetchJSON(BASE + '/pokemon/' + idOrName);
  }

  async function getPokemonSpecies(idOrName) {
    return fetchJSON(BASE + '/pokemon-species/' + idOrName);
  }

  async function getEvolutionChain(chainId) {
    return fetchJSON(BASE + '/evolution-chain/' + chainId);
  }

  async function getGeneration(genNumber) {
    return fetchJSON(BASE + '/generation/' + genNumber);
  }

  async function getRandomPokemon() {
    var id = Math.floor(Math.random() * TOTAL_POKEMON) + 1;
    return getPokemon(id);
  }

  /* Extract numeric ID from a PokeAPI resource URL */
  function idFromUrl(url) {
    return parseInt(url.split('/').filter(Boolean).pop(), 10);
  }

  /* Sprite URL for a Pokemon by ID (no extra API call needed) */
  function spriteUrl(id) {
    return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/' + id + '.png';
  }

  /* Walk the evolution chain tree and return a flat or branching structure.
     Returns an array of "steps", where each step is:
       { species: name, id: number, trigger: string|null, isBranch: bool, branches: [...] }
     We represent the chain as a simple flat array for linear chains,
     or with a branches property for splits (e.g. Eevee).
  */
  function flattenChain(node) {
    var steps = [];

    function walk(n, depth) {
      var id = idFromUrl(n.species.url);
      var trigger = triggerLabel(n.evolution_details && n.evolution_details[0]);
      var step = { name: n.species.name, id: id, trigger: trigger, branches: null };

      if (n.evolves_to.length > 1) {
        // Branching evolution (e.g. Eevee)
        step.branches = n.evolves_to.map(function (child) {
          var cid = idFromUrl(child.species.url);
          var ctrigger = triggerLabel(child.evolution_details && child.evolution_details[0]);
          return { name: child.species.name, id: cid, trigger: ctrigger };
        });
        steps.push(step);
      } else {
        steps.push(step);
        if (n.evolves_to.length === 1) {
          walk(n.evolves_to[0], depth + 1);
        }
      }
    }

    walk(node, 0);
    return steps;
  }

  function triggerLabel(details) {
    if (!details) return null;
    var t = details.trigger && details.trigger.name;
    if (t === 'level-up') {
      if (details.min_level) return 'Lv. ' + details.min_level;
      if (details.min_happiness) return 'Happiness';
      if (details.min_beauty) return 'Beauty';
      if (details.held_item) return 'Hold ' + details.held_item.name.replace(/-/g, ' ');
      if (details.known_move) return 'Know ' + details.known_move.name.replace(/-/g, ' ');
      return 'Level up';
    }
    if (t === 'use-item') {
      return details.item ? details.item.name.replace(/-/g, ' ') : 'Use item';
    }
    if (t === 'trade') {
      return details.held_item ? 'Trade w/ ' + details.held_item.name.replace(/-/g, ' ') : 'Trade';
    }
    if (t === 'shed') return 'Shed';
    if (t === 'spin') return 'Spin';
    if (t === 'tower-of-darkness') return 'Tower Dark';
    if (t === 'tower-of-waters') return 'Tower Water';
    if (t === 'three-critical-hits') return '3 crits';
    if (t === 'take-damage') return 'Take damage';
    if (t === 'other') return 'Special';
    return t ? t.replace(/-/g, ' ') : null;
  }

  /* Extract the evolution chain ID from a species object */
  function evolutionChainId(speciesData) {
    return idFromUrl(speciesData.evolution_chain.url);
  }

  /* Get the first English flavor text from a species */
  function getFlavorText(speciesData) {
    var entries = speciesData.flavor_text_entries || [];
    var en = entries.find(function (e) { return e.language.name === 'en'; });
    if (!en) return '';
    return en.flavor_text.replace(/\f|\n/g, ' ').replace(/\s+/g, ' ').trim();
  }

  window.PokeAPI = {
    getPokemon: getPokemon,
    getPokemonSpecies: getPokemonSpecies,
    getEvolutionChain: getEvolutionChain,
    getGeneration: getGeneration,
    getRandomPokemon: getRandomPokemon,
    idFromUrl: idFromUrl,
    spriteUrl: spriteUrl,
    flattenChain: flattenChain,
    evolutionChainId: evolutionChainId,
    getFlavorText: getFlavorText
  };
})();
