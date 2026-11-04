# CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
# Your Discord call, read from Discord's window (its accessibility tree, so Discord has to be started with
# --force-renderer-accessibility, which discord-setup.ps1 arranges): the call you're in, who's in it, and you.
# Every few seconds, one line of JSON on stdout:
#   { "ok": true, "me": "Keir", "call": "General / Night City", "channel": "General", "people": ["NeonRat", ...] }
#   { "ok": false, "why": "closed" | "blind" }   (no Discord window, or Discord not showing its insides)
# Your messages are never read: only the names of the elements listed below.
param([int]$EveryMs = 3000, [switch]$Once)
$ErrorActionPreference = 'Continue'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$AE = [System.Windows.Automation.AutomationElement]
$walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
$all = [System.Windows.Automation.Condition]::TrueCondition
$DESC = [System.Windows.Automation.TreeScope]::Descendants
# what follows a voice channel's name in Discord, in Spanish and English
$VOICE = '\s*\((?:canal de voz|voice channel)\)'
$MORE = '^(?:y|and)\s+\d+'
# what Discord says about the call itself, after the names
# someone's mic or sound off, next to their name ("Keir, silenciado", "te has silenciado")
$STATE = '(?i)silenciad|ensordecid|\bmuted\b|\bdeafened\b'
$INFO = '^(?:Duraci[oó]n|Call duration|Duration|Actividad|Activit|\d+ (?:segundos?|minutos?|horas?|seconds?|minutes?|hours?)\b)'
# Discord's own labels next to people, never a name
$UI = '^(?:Abrir chat|Open chat|Silenciad|Ensordecid|Muted|Deafened|En directo|Live|Compartiendo|\d+ (?:minutos?|segundos?|horas?|minutes?|seconds?|hours?))'

function Clean($s) { (($s -replace '\s+', ' ').Trim()) }
# "Keir te has silenciado" → "Keir"; "silenciado" alone → ''
function Who($s) { Clean ($s -replace '(?i)\s*[\(\-,:]?\s*(?:te has|se ha|has|est[aá]|is|you are|you)?\s*(?:silenciad|ensordecid|muted|deafened).*$', '') }

function Read-Call {
  $proc = Get-Process -Name Discord -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
  if (-not $proc) { return @{ ok = $false; why = 'closed' } }
  try { $win = $AE::FromHandle($proc.MainWindowHandle) } catch { return @{ ok = $false; why = 'closed' } }
  $els = $win.FindAll($DESC, $all)
  if ($els.Count -lt 50) { return @{ ok = $false; why = 'blind' } }
  $me = $null; $call = $null; $voiceLinks = @(); $meMuted = $false
  for ($i = 0; $i -lt $els.Count; $i++) {
    $name = Clean $els[$i].Current.Name
    if (-not $name) { continue }
    if ($name -match '^(?:Gestionar perfil y estado|Manage profile and status)') {
      # your name: the first text after that button
      $next = $walker.GetNextSibling($els[$i])
      while ($next -and -not $me) { $t = Clean $next.Current.Name; if ($t) { $me = $t }; $next = $walker.GetNextSibling($next) }
    } elseif ($name -match '^(?:Detalles de voz|Voice details|Voice Connected|Voz conectada)') {
      $next = $walker.GetNextSibling($els[$i])
      if ($next) { $t = Clean $next.Current.Name; if ($t) { $call = $t } }
    } elseif ($name -match '^(?:Dejar de silenciar|Activar (?:el )?micr|Unmute)') {
      $meMuted = $true
    } elseif ($name -match $VOICE) {
      $voiceLinks += $els[$i]
    }
  }
  if (-not $call) { return @{ ok = $true; me = $me; call = $null; channel = $null; people = @(); muted = @(); meMuted = $meMuted } }
  # a call with one person (or a group chat): "@kiwi" or the group's name, no " / server"
  if ($call -notmatch ' / ') {
    $other = Clean ($call -replace '^@', '')
    return @{ ok = $true; me = $me; call = $call; channel = $null; dm = $true; people = @($other); muted = @(); meMuted = $meMuted }
  }
  $channel = ($call -split ' / ')[0]
  $people = New-Object System.Collections.Generic.List[string]
  $quiet = New-Object System.Collections.Generic.List[string]
  function Add-One($p) {
    if ($p -match $STATE) {
      $w = Who $p
      if (-not $w -and $people.Count) { $w = $people[$people.Count - 1] }
      if ($w) { if (-not $people.Contains($w)) { $people.Add($w) }; if (-not $quiet.Contains($w)) { $quiet.Add($w) } }
    } elseif ($p -and -not $people.Contains($p)) { $people.Add($p) }
  }
  foreach ($link in $voiceLinks) {
    $name = Clean $link.Current.Name
    if (-not $name.StartsWith($channel)) { continue }
    # "General (canal de voz), NeonRat, Glitchy22, Keir, y 1 más"
    $rest = ($name -replace "^.*?$VOICE,?\s*", '')
    $cut = $false
    foreach ($p in ($rest -split ',\s*')) {
      $p = Clean $p
      if ($p -match $INFO) { break } # the call's duration, its activities…: no more names after this
      if ($p -match $MORE) { $cut = $true } else { Add-One $p }
    }
    # the line above cut short ("y 1 más"): the people listed under it, for the rest
    if (-not $cut) { continue }
    $group = $walker.GetNextSibling($link)
    if (-not $group) { $group = $walker.GetParent($link) }
    if ($group) {
      foreach ($el in $group.FindAll($DESC, $all)) {
        $ct = $el.Current.ControlType.ProgrammaticName
        $n = Clean $el.Current.Name
        if (-not $n -or $n -match $VOICE -or $n -match $INFO -or $n.Length -gt 40) { continue }
        if ($ct -match 'ListItem|TreeItem|Button|Hyperlink' -and $n -notmatch $UI) { Add-One $n }
      }
    }
  }
  if ($me -and $quiet.Contains($me)) { $meMuted = $true }
  return @{ ok = $true; me = $me; call = $call; channel = $channel; people = @($people); muted = @($quiet); meMuted = $meMuted }
}

while ($true) {
  try { $r = Read-Call } catch { $r = @{ ok = $false; why = 'error'; error = "$_" } }
  [Console]::Out.WriteLine(($r | ConvertTo-Json -Compress -Depth 4))
  [Console]::Out.Flush()
  if ($Once) { break }
  Start-Sleep -Milliseconds $EveryMs
}
