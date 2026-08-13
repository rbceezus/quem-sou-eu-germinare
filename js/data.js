const PERSON_FIELDS = [
  { key: 'corDoCabelo', label: 'CABELO' },
  { key: 'faixaAltura', label: 'ALTURA' },
  { key: 'sala', label: 'SALA' },
  { key: 'salaEm2025', label: 'SALA 2025' },
  { key: 'empresa', label: 'EMPRESA' },
  { key: 'usaOculos', label: 'ÓCULOS' },
  { key: 'tamanhoCabelo', label: 'TAM. CABELO' },
];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(cell.trim());
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  if (cell || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }

  const [headers, ...values] = rows;
  if (!headers?.includes('nome')) throw new Error('O CSV precisa ter a coluna "nome".');

  return values.map(columns => Object.fromEntries(
    headers.map((header, index) => [header, columns[index] ?? '']),
  ));
}

function validatePeople(records) {
  const valid = records.filter(person => person.nome?.trim());
  if (!valid.length) throw new Error('Nenhuma pessoa válida foi encontrada.');
  return valid;
}

async function loadPeople() {
  if (window.location.protocol !== 'file:') {
    try {
      const response = await fetch('./data/pessoas.csv', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Erro HTTP ${response.status}`);
      return validatePeople(parseCsv(await response.text()));
    } catch (error) {
      console.warn('Não foi possível ler o CSV; usando a cópia offline.', error);
    }
  }

  return validatePeople(window.PEOPLE_DATA ?? []);
}

function visibleFields(records) {
  return PERSON_FIELDS.filter(field => records.some(person => person[field.key]?.trim()));
}
