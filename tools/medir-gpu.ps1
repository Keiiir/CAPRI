# CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
# Mide cuánta memoria de la gráfica se usa mientras juegas, para elegir el cerebro de Capri.
# Ábrelo antes de la partida y ciérralo (Ctrl+C) al terminar. Guarda una línea cada 2 segundos en tools\gpu-<juego>.csv
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\medir-gpu.ps1 -Juego apex
param([string]$Juego = 'partida', [int]$CadaSeg = 2)
$smi = (Get-Command nvidia-smi -ErrorAction SilentlyContinue).Source
if (-not $smi) { $smi = 'C:\Windows\System32\nvidia-smi.exe' }
if (-not (Test-Path $smi)) { Write-Host 'No encuentro nvidia-smi (viene con el driver de NVIDIA).' -ForegroundColor Yellow; exit 1 }
$out = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "gpu-$Juego.csv"
'hora,memoria_usada_mb,memoria_total_mb,uso_gpu_pct' | Set-Content $out -Encoding UTF8
$pico = 0
Write-Host "Midiendo ($Juego). Juega tu partida entera y pulsa Ctrl+C al acabar." -ForegroundColor Magenta
while ($true) {
  $l = & $smi --query-gpu=memory.used,memory.total,utilization.gpu --format=csv,noheader,nounits
  $p = ($l -split ',') | ForEach-Object { $_.Trim() }
  "$(Get-Date -Format HH:mm:ss),$($p[0]),$($p[1]),$($p[2])" | Add-Content $out -Encoding UTF8
  if ([int]$p[0] -gt $pico) { $pico = [int]$p[0] }
  Write-Host -NoNewline "`r  Ahora: $($p[0]) MB de $($p[1]) MB   ·   Pico: $pico MB   "
  Start-Sleep -Seconds $CadaSeg
}
