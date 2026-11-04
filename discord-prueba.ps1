# CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
# Prueba: ¿puede CAPRI leer quién está en tu llamada de Discord?
# Solo mira la lista de canales de la izquierda de Discord (no tus mensajes) y guarda lo que ve en discord-prueba.txt,
# al lado de este archivo. Ejecútalo con Discord abierto y metido en una llamada:
#   powershell -NoProfile -ExecutionPolicy Bypass -File discord-prueba.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$out = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'discord-prueba.txt'
$lines = New-Object System.Collections.Generic.List[string]

$procs = Get-Process -Name Discord -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }
if (-not $procs) { "No encuentro la ventana de Discord abierta." | Set-Content $out -Encoding UTF8; Write-Host "No encuentro Discord."; exit 1 }
$win = [System.Windows.Automation.AutomationElement]::FromHandle($procs[0].MainWindowHandle)
$lines.Add("Ventana: $($win.Current.Name)")
$T = [System.Windows.Automation.ControlType]
$tree = [System.Windows.Automation.TreeScope]

# Discord only fills in its accessibility tree once something asks for it: ask a few times
$found = $null
for ($try = 0; $try -lt 6 -and -not $found; $try++) {
  $cond = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, $T::Tree)
  $found = $win.FindAll($tree::Descendants, $cond)
  if (-not $found -or $found.Count -eq 0) { $found = $null; Start-Sleep -Milliseconds 1500 }
}
if (-not $found) { $lines.Add("No veo la lista de canales (árbol vacío)."); $lines | Set-Content $out -Encoding UTF8; Write-Host "Hecho, pero no he visto la lista. Mira $out"; exit 0 }

$walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
function Dump($el, $depth) {
  if ($depth -gt 6 -or $lines.Count -gt 400) { return }
  $c = $el.Current
  $name = ($c.Name -replace '\s+', ' ').Trim()
  if ($name) { $lines.Add(('  ' * $depth) + "[$($c.ControlType.ProgrammaticName -replace 'ControlType\.', '')] $name") }
  $child = $walker.GetFirstChild($el)
  while ($child) { Dump $child ($depth + 1); $child = $walker.GetNextSibling($child) }
}
foreach ($t in $found) { $lines.Add("--- lista: $($t.Current.Name)"); Dump $t 0 }
$lines | Set-Content $out -Encoding UTF8
Write-Host "Hecho. Guardado en $out"
