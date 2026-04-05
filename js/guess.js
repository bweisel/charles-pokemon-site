/* =========================================================
   POKEMON EXPLORER — GUESSING GAME (Section 5)
   ========================================================= */

var _guessAnswer = null;

function formatGuestName(name) {
  return name.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
}

function shuffleArray(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}

function pickUniqueIds(count, total) {
  var ids = [];
  while (ids.length < count) {
    var id = Math.floor(Math.random() * total) + 1;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

window.loadGuess = async function () {
  _guessAnswer = null;

  var container = document.getElementById('guess-container');
  var startEl   = document.getElementById('guess-start');
  var resultEl  = document.getElementById('guess-result');
  var nextBtn   = document.getElementById('guess-next-btn');

  container.classList.add('hidden');
  resultEl.classList.add('hidden');
  nextBtn.classList.add('hidden');
  document.getElementById('guess-error').classList.add('hidden');

  showLoading();
  try {
    var total = window.PokeAPI.TOTAL_POKEMON;
    var ids = pickUniqueIds(4, total);

    // Fetch all 4 in parallel — first id is the answer
    var pokemon = await Promise.all(ids.map(function (id) {
      return window.PokeAPI.getPokemon(id);
    }));

    _guessAnswer = pokemon[0];

    // Set up silhouette image
    var imgEl = document.getElementById('guess-img');
    var artwork = _guessAnswer.sprites &&
      _guessAnswer.sprites.other &&
      _guessAnswer.sprites.other['official-artwork'] &&
      _guessAnswer.sprites.other['official-artwork'].front_default;
    imgEl.src = artwork || window.PokeAPI.spriteUrl(_guessAnswer.id);
    imgEl.className = 'silhouette';

    // Build shuffled choices
    var choices = shuffleArray(pokemon.map(function (p) { return p.name; }));
    var btnsEl = document.getElementById('guess-choices');
    btnsEl.innerHTML = '';
    choices.forEach(function (name) {
      var wrapper = document.createElement('div');
      wrapper.className = 'guess-choice';

      var btn = document.createElement('button');
      btn.className = 'guess-btn';
      btn.textContent = formatGuestName(name);
      btn.dataset.name = name;
      btn.onclick = function () { handleGuess(btn, name); };

      var speakBtn = window.PokeAPI.createSpeakButton(name);
      speakBtn.classList.add('btn-speak--guess');

      wrapper.appendChild(btn);
      wrapper.appendChild(speakBtn);
      btnsEl.appendChild(wrapper);
    });

    startEl.classList.add('hidden');
    container.classList.remove('hidden');
  } catch (e) {
    var err = document.getElementById('guess-error');
    err.textContent = 'Could not load a Pokemon. Check your internet and try again!';
    err.classList.remove('hidden');
  } finally {
    hideLoading();
  }
};

function handleGuess(btn, name) {
  if (name === _guessAnswer.name) {
    // Correct!
    btn.classList.add('correct');
    document.getElementById('guess-img').className = 'revealed';

    var resultEl = document.getElementById('guess-result');
    resultEl.textContent = 'Yes! It\'s ' + formatGuestName(_guessAnswer.name) + '!';
    resultEl.className = 'guess-result correct';
    resultEl.classList.remove('hidden');

    document.getElementById('guess-next-btn').classList.remove('hidden');
    document.querySelectorAll('.guess-btn').forEach(function (b) {
      b.disabled = true;
      if (b.dataset.name === _guessAnswer.name && !b.classList.contains('correct')) {
        b.classList.add('correct');
      }
    });
  } else {
    // Wrong — shake and disable this button
    btn.classList.add('wrong');
    btn.disabled = true;
    btn.style.animation = 'shake 0.35s ease';
    setTimeout(function () { btn.style.animation = ''; }, 350);
  }
}
