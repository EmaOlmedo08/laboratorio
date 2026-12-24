# Revisa y compila el programa de la placa en Windows. Uso: .\placa\compilar.ps1 [-Programa primer-programa] [-SoloRevisar]
# La primera vez instala ESPHome en una carpeta aislada y baja las herramientas de Espressif (unos 4 GB).
# La carpeta tiene que ser corta y sin espacios: las herramientas de la placa fallan si no.
param([string]$Programa = "primer-programa", [string]$Carpeta = "C:\esphome-ema", [switch]$SoloRevisar)
$ErrorActionPreference = "Stop"
$version = "2026.12.2"
$aca = $PSScriptRoot
if (-not (Test-Path "$aca\secrets.yaml")) { throw "Falta secrets.yaml: copiá secrets.ejemplo.yaml con ese nombre y poné tus claves." }
$esphome = "$Carpeta\venv\Scripts\esphome.exe"
if (-not (Test-Path $esphome)) {
  New-Item -ItemType Directory -Force $Carpeta | Out-Null
  py -3 -m venv "$Carpeta\venv"
  & "$Carpeta\venv\Scripts\python.exe" -m pip install --quiet "esphome==$version"
}
$trabajo = "$Carpeta\trabajo"
New-Item -ItemType Directory -Force $trabajo, "$aca\salida" | Out-Null
Copy-Item "$aca\$Programa.yaml", "$aca\secrets.yaml" $trabajo -Force
$env:ESPHOME_DATA_DIR = "$Carpeta\datos"; $env:ESPHOME_ESP_IDF_PREFIX = "$Carpeta\idf"
$env:PYTHONUTF8 = "1"
Remove-Item Env:MSYSTEM -ErrorAction SilentlyContinue   # desde Git Bash las herramientas no andan
Push-Location $trabajo
try {
  # "config" muestra las claves por pantalla: se oculta su salida y se usa solo si dio bien o mal.
  $ErrorActionPreference = "Continue"
  $salida = & $esphome config "$Programa.yaml" 2>&1 | Out-String
  if ($LASTEXITCODE -ne 0) { $salida -split "`n" | Where-Object { $_ -notmatch "password|clave" } | Write-Host; throw "El programa tiene un error." }
  Write-Host "El programa esta bien escrito."
  if ($SoloRevisar) { return }
  & $esphome compile "$Programa.yaml"
  if ($LASTEXITCODE -ne 0) { throw "No compilo." }
} finally { Pop-Location }
$nombre = (Select-String -Path "$aca\$Programa.yaml" -Pattern '^\s{2}name:\s*(\S+)' | Select-Object -First 1).Matches[0].Groups[1].Value
foreach ($t in "factory", "ota") {
  $f = Get-ChildItem "$Carpeta\datos\build\$nombre" -Recurse -Filter "firmware.$t.bin" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $f) { throw "No aparece firmware.$t.bin" }
  Copy-Item $f.FullName "$aca\salida\$nombre.$t.bin" -Force
}
Write-Host "Listo, en placa\salida:"
Write-Host "  $nombre.factory.bin  primera carga, por cable"
Write-Host "  $nombre.ota.bin      actualizar desde la pagina de la placa"
Write-Host "Los dos llevan tus claves adentro: no los publiques."
