# CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
# So CAPRI can see who's in your Discord call: Discord started with --force-renderer-accessibility from now on.
# Changes only Discord's own shortcuts (desktop, Start menu, taskbar) and its "start with Windows" entry, adding that
# flag to them. Run it again any time (Discord's updates may put them back): it only adds what's missing.
# One line of JSON: { "changed": n, "places": [...] }
$ErrorActionPreference = 'Continue'
$FLAG = '--force-renderer-accessibility'
$LAUNCH = "--processStart Discord.exe --process-start-args `"$FLAG`""
$changed = 0; $places = @()
$shell = New-Object -ComObject WScript.Shell
$dirs = @(
  [Environment]::GetFolderPath('Desktop'),
  [Environment]::GetFolderPath('Programs'),
  (Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar')
) | Where-Object { $_ -and (Test-Path $_) }
foreach ($dir in $dirs) {
  foreach ($file in Get-ChildItem -Path $dir -Filter '*.lnk' -Recurse -ErrorAction SilentlyContinue) {
    $link = $shell.CreateShortcut($file.FullName)
    if ($link.TargetPath -notmatch '\\Discord\\Update\.exe$') { continue }
    if ($link.Arguments -notmatch '--processStart\s+Discord\.exe') { continue }
    if ($link.Arguments -match [regex]::Escape($FLAG)) { continue }
    $link.Arguments = $LAUNCH
    $link.Save()
    $changed++; $places += $file.FullName
  }
}
$run = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$value = (Get-ItemProperty -Path $run -Name 'Discord' -ErrorAction SilentlyContinue).Discord
if ($value -and $value -match 'Update\.exe' -and $value -notmatch [regex]::Escape($FLAG)) {
  $exe = ($value -split '\s+--')[0]
  Set-ItemProperty -Path $run -Name 'Discord' -Value "$exe $LAUNCH"
  $changed++; $places += 'inicio de Windows'
}
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::Out.WriteLine((@{ changed = $changed; places = $places } | ConvertTo-Json -Compress))
