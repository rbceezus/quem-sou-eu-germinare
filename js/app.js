/* Interface inspirada no fluxo simples do Who Are Ya.
   Para adicionar pessoas, edite apenas data/pessoas.csv. */
const app = document.querySelector('#app');
let people = [];
let secret = null;
let guesses = [];

const initials = name => name.split(' ').map(word => word[0]).slice(0, 2).join('');

function newGame() {
  secret = people[Math.floor(Math.random() * people.length)];
  guesses = [];
  render();
}

function render() {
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
          <input id="name-input" type="search" autocomplete="off" placeholder="Ex.: Ana Beatriz" />
          <button id="guess-button" class="primary" type="button">Tentar</button>
        </div>
        <div id="suggestions" class="suggestions"></div>
      </section>

      <p class="counter">TENTATIVAS: <b>${guesses.length}</b>${guesses.length ? ` DE ${people.length}` : ''}</p>

      <section class="guesses" aria-live="polite">
        ${guesses.length ? guesses.map(guessCard).join('') : emptyState()}
      </section>
    </main>
  `;

  document.querySelector('#restart').onclick = newGame;
  const input = document.querySelector('#name-input');
  input.oninput = () => showSuggestions(input.value);
  input.onkeydown = event => {
    if (event.key === 'Enter') attempt(input.value);
  };
  document.querySelector('#guess-button').onclick = () => attempt(input.value);
  input.focus();
}

function emptyState() {
  return `<div class="empty"><span>⌕</span><p>Sua primeira tentativa aparecerá aqui.</p></div>`;
}

function showSuggestions(query) {
  const box = document.querySelector('#suggestions');
  const normalized = query.trim().toLocaleLowerCase('pt-BR');
  if (!normalized) {
    box.innerHTML = '';
    return;
  }
  const results = people
    .filter(person => person.nome.toLocaleLowerCase('pt-BR').includes(normalized))
    .slice(0, 6);
  box.innerHTML = results.map(person => `
    <button type="button" data-person="${person.nome}">
      <span>${initials(person.nome)}</span>${person.nome}
    </button>
  `).join('') || '<p>Nenhuma pessoa encontrada.</p>';
  box.querySelectorAll('[data-person]').forEach(button => {
    button.onclick = () => attempt(button.dataset.person);
  });
}

function attempt(name) {
  const person = people.find(item => item.nome.toLocaleLowerCase('pt-BR') === name.trim().toLocaleLowerCase('pt-BR'));
  const box = document.querySelector('#suggestions');
  if (!person) {
    box.innerHTML = '<p>Escolha um nome válido da lista.</p>';
    return;
  }
  if (guesses.some(item => item.nome === person.nome)) {
    box.innerHTML = '<p>Esse nome já foi usado.</p>';
    return;
  }
  guesses.unshift(person);
  if (person.nome === secret.nome) {
    renderWin(person);
    return;
  }
  render();
}

function field(label, value, matches) {
  return `
    <div class="clue ${matches ? 'correct' : 'wrong'}">
      <span>${value}</span>
      <small>${label}</small>
      <b>${matches ? '✓' : '×'}</b>
    </div>
  `;
}

function guessCard(person) {
  return `
    <article class="guess-card">
      <div class="person-name">
        <div class="avatar">${initials(person.nome)}</div>
        <strong>${person.nome}</strong>
      </div>
      <div class="clues">
        ${field('CABELO', person.corDoCabelo, person.corDoCabelo === secret.corDoCabelo)}
        ${field('ALTURA', person.faixaAltura, person.faixaAltura === secret.faixaAltura)}
        ${field('SALA', person.sala, person.sala === secret.sala)}
        ${field('SALA 2025', person.salaEm2025, person.salaEm2025 === secret.salaEm2025)}
        ${field('EMPRESA', person.empresa, person.empresa === secret.empresa)}
        ${field('ÓCULOS', person.usaOculos, person.usaOculos === secret.usaOculos)}
        ${field('TAM. CABELO', person.tamanhoCabelo, person.tamanhoCabelo === secret.tamanhoCabelo)}
      </div>
    </article>
  `;
}

function renderWin(person) {
  app.innerHTML = `
    <main class="win-screen">
      <div class="win-mark">✓</div>
      <p class="eyebrow">VOCÊ DESCOBRIU!</p>
      <h1>${person.nome}</h1>
      <p>O dev secreto foi encontrado em <strong>${guesses.length} tentativa${guesses.length === 1 ? '' : 's'}</strong>.</p>
      <button id="play-again" class="primary" type="button">Jogar novamente</button>
    </main>
  `;
  document.querySelector('#play-again').onclick = newGame;
}

loadPeople().then(data => {
  people = data;
  newGame();
}).catch(() => {
  app.innerHTML = '<main class="win-screen"><h1>Não foi possível carregar os dados.</h1></main>';
});
