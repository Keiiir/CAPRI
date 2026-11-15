# CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
# Crea el acceso directo de CAPRI (escritorio y menú Inicio). Ejecútalo una vez, desde esta carpeta:
#   powershell -NoProfile -ExecutionPolicy Bypass -File crear-acceso-directo.ps1
# Solo hace falta si usas CAPRI desde el código; con el instalador ya tienes el acceso directo.
# CAPRI se abre desde esta misma carpeta, sin ventana de consola: cada cambio que se haga aquí está en la siguiente
# vez que la abras, sin reinstalar nada.
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$electron = Join-Path $here 'node_modules\electron\dist\electron.exe'
$icon = Join-Path $here 'assets\icons\capri.ico'
if (-not (Test-Path $electron)) { throw "No encuentro $electron. Ejecuta 'npm install' en $here primero." }

$shell = New-Object -ComObject WScript.Shell
$places = @(
  [Environment]::GetFolderPath('Desktop'),
  (Join-Path ([Environment]::GetFolderPath('Programs')) '')
)
foreach ($place in $places) {
  $link = $shell.CreateShortcut((Join-Path $place 'CAPRI.lnk'))
  $link.TargetPath = $electron
  $link.Arguments = "`"$here`""
  $link.WorkingDirectory = $here
  $link.IconLocation = "$icon,0"
  $link.Description = 'CAPRI, tu compañera de escritorio'
  $link.Save()
  Write-Host "Acceso directo creado: $(Join-Path $place 'CAPRI.lnk')"
}
Write-Host 'Listo. Abre CAPRI desde el icono del escritorio o del menú Inicio.'
