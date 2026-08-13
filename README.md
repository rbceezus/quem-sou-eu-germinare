# Who's the Dev?

Jogo de adivinhação da turma de ADS, feito com HTML, CSS e JavaScript puro.

## Editando as pessoas

O arquivo principal é `data/pessoas.csv`. A coluna `nome` é obrigatória; a coluna `foto` deve conter o caminho relativo dentro de `assets/people`, por exemplo:

```csv
nome,corDoCabelo,faixaAltura,sala,salaEm2025,empresa,usaOculos,tamanhoCabelo,foto
Alisson Alves,Preto,Alta,3A,2A,Empresa X,Sim,Curto,assetsfull/alisson-alves.png
```

Campos ainda vazios não são exibidos como pistas. Depois de editar o CSV, rode no PowerShell:

```powershell
.\tools\generate-people-data.ps1
```

Isso atualiza `js/people-data.js`, usado quando o `index.html` é aberto diretamente. Em um servidor local, o jogo lê o CSV automaticamente.

Para validar nomes duplicados e fotos ausentes:

```powershell
.\tools\validate-data.ps1
```

## Executando

É possível abrir `index.html` com duplo clique. Para desenvolvimento, prefira um servidor local para que mudanças no CSV sejam refletidas sem gerar a cópia offline.
