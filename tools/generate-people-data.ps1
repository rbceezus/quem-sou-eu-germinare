$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$csvPath = Join-Path $projectRoot 'data\pessoas.csv'
$outputPath = Join-Path $projectRoot 'js\people-data.js'

$people = Import-Csv -LiteralPath $csvPath
$json = $people | ConvertTo-Json -Depth 4
$content = @"
// Arquivo gerado a partir de data/pessoas.csv.
// Execute tools/generate-people-data.ps1 após editar o CSV para manter o modo offline atualizado.
window.PEOPLE_DATA = $json;
"@

[System.IO.File]::WriteAllText($outputPath, $content, [System.Text.UTF8Encoding]::new($false))
Write-Host "Cópia offline atualizada: $($people.Count) pessoas."
