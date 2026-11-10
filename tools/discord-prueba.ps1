# CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
# Prueba: ¿puede CAPRI leer quién está en tu llamada de Discord?
# Solo mira cómo está montada la ventana de Discord (se salta el chat, no lee tus mensajes) y guarda lo que ve en discord-prueba.txt,
# al lado de este archivo. Ejecútalo con Discord abierto y metido en una llamada:
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\discord-prueba.ps1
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

# Discord only fills in its accessibility tree once something asks for it: ask, wait, ask again
$all = $null
for ($try = 0; $try -lt 5; $try++) {
  $all = $win.FindAll($tree::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
  $lines.Add("intento $($try + 1): $($all.Count) elementos")
  if ($all.Count -gt 50) { break }
  Start-Sleep -Milliseconds 2000
}

# its shape, without your messages: the chat (a list called "Mensajes…"/"Messages…") is skipped whole
$walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
$SKIP = '^(Mensajes|Messages|Chat)'
function Dump($el, $depth) {
  if ($depth -gt 14 -or $lines.Count -gt 600) { return }
  $c = $el.Current
  $name = ($c.Name -replace '\s+', ' ').Trim()
  if ($name -match $SKIP) { $lines.Add(('  ' * $depth) + "[$($c.ControlType.ProgrammaticName -replace 'ControlType\.', '')] (chat, saltado)"); return }
  if ($name.Length -gt 60) { $name = $name.Substring(0, 60) + '…' }
  $lines.Add(('  ' * $depth) + "[$($c.ControlType.ProgrammaticName -replace 'ControlType\.', '')] $name")
  $child = $walker.GetFirstChild($el)
  while ($child) { Dump $child ($depth + 1); $child = $walker.GetNextSibling($child) }
}
Dump $win 0
$lines | Set-Content $out -Encoding UTF8
Write-Host "Hecho. Guardado en $out ($($lines.Count) líneas)"
