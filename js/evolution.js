/* =========================================================
   POKEMON EXPLORER — EVOLUTION SECTION (Section 2)
   ========================================================= */

function showEvoError(msg) {
  var el = document.getElementById('evo-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideEvoError() {
  document.getElementById('evo-error').classList.add('hidden');
}

/* Build one evolution node (clickable box with sprite + name) */
function buildEvoNode(name, id, trigger) {
  var node = document.createElement('div');
  node.className = 'evo-node';
  node.title = 'Click to view ' + name;
  node.onclick = function () { window.loadPokemon(id); };

  var img = document.createElement('img');
  img.src = window.PokeAPI.spriteUrl(id);
  img.alt = name;

  var nameEl = document.createElement('div');
  nameEl.className = 'evo-node-name';
  nameEl.textContent = name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });

  var speakBtn = window.PokeAPI.createSpeakButton(name);
  speakBtn.classList.add('btn-speak--evo');

  node.appendChild(img);
  node.appendChild(nameEl);
  node.appendChild(speakBtn);

  if (trigger) {
    var triggerEl = document.createElement('div');
    triggerEl.className = 'evo-trigger';
    triggerEl.textContent = trigger;
    triggerEl.style.fontSize = '0.38rem';
    triggerEl.style.color = '#888';
    node.appendChild(triggerEl);
  }

  return node;
}

/* Build an arrow element between nodes */
function buildArrow(trigger) {
  var arrow = document.createElement('div');
  arrow.className = 'evo-arrow';

  var icon = document.createElement('div');
  icon.className = 'evo-arrow-icon';
  icon.textContent = '→';

  var label = document.createElement('div');
  label.className = 'evo-trigger';
  label.textContent = trigger || '';

  arrow.appendChild(icon);
  if (trigger) arrow.appendChild(label);
  return arrow;
}

window.renderEvolutionChain = function (chainData) {
  hideEvoError();
  var container = document.getElementById('evo-chain-container');
  container.innerHTML = '';
  container.classList.remove('hidden');

  var steps = window.PokeAPI.flattenChain(chainData.chain);

  var chain = document.createElement('div');
  chain.className = 'evo-chain';

  steps.forEach(function (step, i) {
    // Add arrow before each step except the first
    if (i > 0 && !steps[i - 1].branches) {
      chain.appendChild(buildArrow(step.trigger));
    }

    if (step.branches) {
      // Branching evolution (e.g. Eevee)
      var branchWrap = document.createElement('div');
      branchWrap.className = 'evo-branch-container';

      // Base node
      chain.appendChild(buildEvoNode(step.name, step.id, null));

      // Arrow + branch column
      var branchGroup = document.createElement('div');
      branchGroup.className = 'evo-branch-col';

      step.branches.forEach(function (b) {
        var row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.appendChild(buildArrow(b.trigger));
        row.appendChild(buildEvoNode(b.name, b.id, null));
        branchGroup.appendChild(row);
      });

      chain.appendChild(branchGroup);
    } else {
      chain.appendChild(buildEvoNode(step.name, step.id, null));
    }
  });

  // If only one Pokemon (no evolution), show a note
  if (steps.length === 1 && (!steps[0].branches || steps[0].branches.length === 0)) {
    var note = document.createElement('p');
    note.style.cssText = 'font-size:0.55rem;color:#888;text-align:center;padding:16px';
    note.textContent = 'This Pokemon does not evolve!';
    container.appendChild(note);
    return;
  }

  container.appendChild(chain);
};

window.searchEvolution = async function () {
  var input = document.getElementById('evo-search').value.trim().toLowerCase().replace(/\s+/g, '-');
  if (!input) return;
  hideEvoError();
  showLoading();
  try {
    var species = await window.PokeAPI.getPokemonSpecies(input);
    var chainId = window.PokeAPI.evolutionChainId(species);
    var chainData = await window.PokeAPI.getEvolutionChain(chainId);
    window.renderEvolutionChain(chainData);
  } catch (e) {
    document.getElementById('evo-chain-container').classList.add('hidden');
    showEvoError('Could not find that Pokemon. Try a different name!');
  } finally {
    hideLoading();
  }
};

window.loadRandomEvolution = async function () {
  hideEvoError();
  showLoading();
  try {
    var data = await window.PokeAPI.getRandomPokemon();
    var species = await window.PokeAPI.getPokemonSpecies(data.id);
    var chainId = window.PokeAPI.evolutionChainId(species);
    var chainData = await window.PokeAPI.getEvolutionChain(chainId);
    // Pre-fill the search box with the Pokemon's name
    document.getElementById('evo-search').value =
      data.name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    window.renderEvolutionChain(chainData);
  } catch (e) {
    showEvoError('Could not load an evolution chain. Try again!');
  } finally {
    hideLoading();
  }
};
