// O fallback permite abrir index.html diretamente, sem servidor local.
// Em um servidor, o arquivo data/pessoas.csv tem prioridade.
const fallback = `nome,corDoCabelo,faixaAltura,sala,salaEm2025,empresa,usaOculos,tamanhoCabelo
Ana Beatriz,Preto,Alta,ADS 3A,ADS 2A,TechNova,Sim,Longo
Bruno Lima,Castanho,Média,ADS 3A,ADS 2B,CodeLabs,Não,Curto
Camila Souza,Loiro,Baixa,ADS 3B,ADS 2A,InovaCorp,Sim,Longo
Diego Alves,Preto,Alta,ADS 3B,ADS 2B,ByteWorks,Não,Curto
Elisa Martins,Ruivo,Média,ADS 3A,ADS 2A,CloudNine,Não,Médio
Felipe Costa,Castanho,Alta,ADS 3B,ADS 2B,TechNova,Sim,Curto
Gabriela Rocha,Preto,Baixa,ADS 3A,ADS 2A,CodeLabs,Sim,Médio
Henrique Melo,Loiro,Média,ADS 3B,ADS 2B,InovaCorp,Não,Curto
Isabela Freitas,Castanho,Alta,ADS 3A,ADS 2A,ByteWorks,Sim,Longo
João Pedro,Preto,Média,ADS 3B,ADS 2B,CloudNine,Não,Curto
Karina Dias,Ruivo,Baixa,ADS 3A,ADS 2A,TechNova,Sim,Longo
Lucas Nunes,Castanho,Alta,ADS 3B,ADS 2B,CodeLabs,Não,Médio`;

function parse(raw) {
  const [head, ...rows] = raw.trim().split(/\r?\n/);
  const keys = head.split(',');
  return rows.map(row => Object.fromEntries(keys.map((key, i) => [key, row.split(',')[i]?.trim()])));
}

async function loadPeople() {
  try {
    const response = await fetch('./data/pessoas.csv');
    if (!response.ok) throw new Error('CSV indisponível');
    return parse(await response.text());
  } catch {
    return parse(fallback);
  }
}

function questionsFor(people) {
  return Object.keys(people[0] || {})
    .filter(key => !['nome', 'foto'].includes(key))
    .flatMap(key => [...new Set(people.map(person => person[key]).filter(Boolean))]
      .map(value => ({ key, value, label: label(key, value) })));
}

function label(key, value) {
  if (key === 'usaOculos') return 'Usa óculos?';
  if (key === 'tamanhoCabelo' || key === 'corDoCabelo') return `Tem cabelo ${value.toLowerCase()}?`;
  if (key === 'faixaAltura') return `É de altura ${value.toLowerCase()}?`;
  if (key === 'sala') return `Está na ${value}?`;
  if (key === 'salaEm2025') return `Estava na ${value} em 2025?`;
  if (key === 'empresa') return `Trabalha na ${value}?`;
  return `Possui ${key}: ${value}?`;
}
