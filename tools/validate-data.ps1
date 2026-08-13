$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$csvPath = Join-Path $projectRoot 'data\pessoas.csv'
$peopleRoot = Join-Path $projectRoot 'assets\people'
$people = Import-Csv -LiteralPath $csvPath

if (-not $people) { throw 'O CSV não contém pessoas.' }
if (-not ($people[0].PSObject.Properties.Name -contains 'nome')) { throw 'A coluna nome é obrigatória.' }
if (-not ($people[0].PSObject.Properties.Name -contains 'foto')) { throw 'A coluna foto é obrigatória.' }

$emptyNames = @($people | Where-Object { [string]::IsNullOrWhiteSpace($_.nome) })
$duplicateNames = @($people | Group-Object nome | Where-Object Count -gt 1)
$missingPhotos = @($people | Where-Object {
  [string]::IsNullOrWhiteSpace($_.foto) -or
  -not (Test-Path -LiteralPath (Join-Path $peopleRoot $_.foto))
})

if ($emptyNames.Count) { throw "$($emptyNames.Count) linha(s) sem nome." }
if ($duplicateNames.Count) { throw "Nomes duplicados: $($duplicateNames.Name -join ', ')." }
if ($missingPhotos.Count) { throw "Fotos ausentes para: $($missingPhotos.nome -join ', ')." }

Write-Host "Dados válidos: $($people.Count) pessoas e fotos encontradas."
