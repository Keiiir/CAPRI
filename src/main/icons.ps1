# The icons on the desktop: their names and where they are, in physical pixels, as one line of JSON.
# Read through UI Automation (Windows' accessibility API), the way a screen reader sees them. Nothing is changed.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
Add-Type -Namespace Capri -Name Dpi -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();'
[void][Capri.Dpi]::SetProcessDPIAware() # physical pixels, like the window watcher's

$A = [Windows.Automation.AutomationElement]
$scope = [Windows.Automation.TreeScope]
$root = $A::RootElement
$byClass = { param($name) New-Object Windows.Automation.PropertyCondition($A::ClassNameProperty, $name) }

# the icons live in a SysListView32 under Progman, or under a WorkerW when the wallpaper slideshow is on
$list = $null
foreach ($top in @('Progman', 'WorkerW')) {
  foreach ($owner in $root.FindAll($scope::Children, (& $byClass $top))) {
    $list = $owner.FindFirst($scope::Descendants, (& $byClass 'SysListView32'))
    if ($list) { break }
  }
  if ($list) { break }
}
if (-not $list) { '[]'; exit 0 }

$items = $list.FindAll($scope::Children, (New-Object Windows.Automation.PropertyCondition($A::ControlTypeProperty, [Windows.Automation.ControlType]::ListItem)))
$out = New-Object System.Collections.Generic.List[object]
foreach ($item in $items) {
  if ($out.Count -ge 80) { break }
  $r = $item.Current.BoundingRectangle
  if ($r.IsEmpty -or $r.Width -lt 8) { continue }
  $out.Add([ordered]@{ name = $item.Current.Name; x = [int]$r.X; y = [int]$r.Y; w = [int]$r.Width; h = [int]$r.Height })
}
if ($out.Count -eq 0) { '[]' } else { ConvertTo-Json -InputObject @($out) -Compress }
