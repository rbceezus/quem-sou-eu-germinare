const app = document.querySelector('#app');

const state = {
  people: [],
  fields: [],
  secret: null,
  guesses: [],
  finished: false,
};

function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('pt-BR');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function initials(name) {
  return name.split(/\s+/).filter(Boolean).map(word => word[0]).slice(0, 2).join('').toUpperCase();
}

function photoUrl(person) {
  if (!person.foto) return '';
  const safePath = person.foto.replaceAll('\\', '/').split('/').map(encodeURIComponent).join('/');
  return `assets/people/${safePath}`;
}

function personAvatar(person, className = 'avatar') {
  const url = photoUrl(person);
  if (!url) return `<span class="${className} fallback-avatar">${escapeHtml(initials(person.nome))}</span>`;

  return `<img class="${className}" src="${url}" alt="Foto de ${escapeHtml(person.nome)}"
    onerror="this.hidden=true;this.nextElementSibling.hidden=false">
    <span class="${className} fallback-avatar" hidden>${escapeHtml(initials(person.nome))}</span>`;
}

function startGame() {
  state.secret = state.people[Math.floor(Math.random() * state.people.length)];
  state.guesses = [];
  state.finished = false;
  renderGame();
}

function renderGame() {
  app.innerHTML = `
    <header class="topbar">
      <strong>WHO'S THE DEV?</strong>
      <button id="restart" type="button">↻ Nova partida</button>
    </header>

    <main class="game">
      <section class="intro">
        <p class="eyebrow">DESAFIO DA TURMA DE ADS</p>
        <h1>Quem é o dev secreto?</h1>
        <p>Digite o nome de uma pessoa e compare as pistas.</p>
      </section>

      <section class="guess-box" aria-label="Fazer uma tentativa">
        <label for="name-input">Digite um nome</label>
        <div class="input-line">
          <input id="name-input" type="search" autocomplete="off"
            placeholder="Comece a digitar..." aria-controls="suggestions" />
          <button id="guess-button" class="primary" type="button">Tentar</button>
        </div>
        <div id="suggestions" class="suggestions" role="listbox"></div>
      </section>

      ${state.fields.length ? '' : `
        <p class="data-notice">As pessoas e fotos já estão prontas. Preencha os outros campos do CSV para liberar as pistas.</p>
      `}

      <p class="counter">TENTATIVAS: <b>${state.guesses.length}</b></p>
      <section class="guesses" aria-live="polite">
        ${state.guesses.length ? state.guesses.map(renderGuess).join('') : renderEmptyState()}
      </section>
    </main>
  `;

  const input = document.querySelector('#name-input');
  document.querySelector('#restart').addEventListener('click', startGame);
  document.querySelector('#guess-button').addEventListener('click', () => attempt(input.value));
  input.addEventListener('input', () => renderSuggestions(input.value));
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') attempt(input.value);
    if (event.key === 'Escape') clearSuggestions();
  });
  input.focus();
}

function renderEmptyState() {
  return '<div class="empty"><span>⌕</span><p>Sua primeira tentativa aparecerá aqui.</p></div>';
}

function renderSuggestions(query) {
  const box = document.querySelector('#suggestions');
  const search = normalize(query);
  if (!search) return clearSuggestions();

  const results = state.people
    .filter(person => normalize(person.nome).includes(search))
    .filter(person => !state.guesses.some(guess => guess.nome === person.nome))
    .slice(0, 7);

  box.innerHTML = results.length
    ? results.map(person => `
      <button type="button" role="option" data-person="${escapeHtml(person.nome)}">
        ${personAvatar(person, 'suggestion-avatar')}
        <span>${escapeHtml(person.nome)}</span>
      </button>
    `).join('')
    : '<p>Nenhuma pessoa encontrada.</p>';

  box.querySelectorAll('[data-person]').forEach(button => {
    button.addEventListener('click', () => attempt(button.dataset.person));
  });
}

function clearSuggestions() {
  const box = document.querySelector('#suggestions');
  if (box) box.innerHTML = '';
}

function showInputMessage(message) {
  const box = document.querySelector('#suggestions');
  box.innerHTML = `<p class="input-message">${escapeHtml(message)}</p>`;
}

function attempt(name) {
  const person = state.people.find(item => normalize(item.nome) === normalize(name));
  if (!person) return showInputMessage('Escolha um nome válido da lista.');
  if (state.guesses.some(item => item.nome === person.nome)) return showInputMessage('Esse nome já foi usado.');

  state.guesses.unshift(person);
  if (person.nome === state.secret.nome) return renderWin(person);
  renderGame();
}

function renderClue(field, person) {
  const value = person[field.key]?.trim();
  if (!value) {
    return `<div class="clue unknown"><span>—</span><small>${field.label}</small></div>`;
  }

  const secretValue = state.secret[field.key]?.trim();
  const matches = Boolean(secretValue) && normalize(value) === normalize(secretValue);
  return `
    <div class="clue ${matches ? 'correct' : 'wrong'}">
      <span>${escapeHtml(value)}</span>
      <small>${field.label}</small>
      <b aria-label="${matches ? 'Correto' : 'Incorreto'}">${matches ? '✓' : '×'}</b>
    </div>
  `;
}

function renderGuess(person) {
  return `
    <article class="guess-card">
      <div class="person-name">
        ${personAvatar(person)}
        <strong>${escapeHtml(person.nome)}</strong>
      </div>
      ${state.fields.length ? `<div class="clues">${state.fields.map(field => renderClue(field, person)).join('')}</div>` : ''}
    </article>
  `;
}

function renderWin(person) {
  state.finished = true;
  app.innerHTML = `
    <main class="win-screen">
      <div class="winner-photo">${personAvatar(person, 'winner-avatar')}</div>
      <p class="eyebrow">VOCÊ DESCOBRIU!</p>
      <h1>${escapeHtml(person.nome)}</h1>
      <p>O dev secreto foi encontrado em <strong>${state.guesses.length} tentativa${state.guesses.length === 1 ? '' : 's'}</strong>.</p>
      <button id="play-again" class="primary" type="button">Jogar novamente</button>
    </main>
  `;
  document.querySelector('#play-again').addEventListener('click', startGame);
}

function renderFatalError(error) {
  console.error(error);
  app.innerHTML = `
    <main class="error-screen">
      <h1>Não foi possível carregar o jogo.</h1>
      <p>${escapeHtml(error.message)}</p>
    </main>
  `;
}

loadPeople()
  .then(people => {
    state.people = people;
    state.fields = visibleFields(people);
    startGame();
  })
  .catch(renderFatalError);
