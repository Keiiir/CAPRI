# CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
# The icons on the desktop: their names and where their pictures are, in physical pixels, as one line of JSON.
# The desktop's icon list (a list view in Explorer) is asked directly: how many icons, where each one is, and its name.
# Its answers land in a small buffer lent inside Explorer, read back and freed. Nothing on the desktop is changed.
# -Why: also says on stderr what it found.
param([switch]$Why)
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class CapriDesk {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindow(string cls, string name);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindowEx(IntPtr parent, IntPtr after, string cls, string name);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc proc, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern IntPtr SendMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr h, ref POINT p);
  [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [DllImport("kernel32.dll")] static extern IntPtr VirtualAllocEx(IntPtr p, IntPtr at, UIntPtr size, uint type, uint protect);
  [DllImport("kernel32.dll")] static extern bool VirtualFreeEx(IntPtr p, IntPtr at, UIntPtr size, uint type);
  [DllImport("kernel32.dll")] static extern bool WriteProcessMemory(IntPtr p, IntPtr at, byte[] data, UIntPtr size, out UIntPtr done);
  [DllImport("kernel32.dll")] static extern bool ReadProcessMemory(IntPtr p, IntPtr at, byte[] data, UIntPtr size, out UIntPtr done);

  const uint LVM_GETITEMCOUNT = 0x1004, LVM_GETITEMRECT = 0x100E, LVM_GETITEMTEXTW = 0x1073;
  const int LVIR_ICON = 1;
  const uint VM = 0x0008 | 0x0010 | 0x0020 | 0x0400; // operation, read, write, query
  const uint COMMIT = 0x1000, RESERVE = 0x2000, RELEASE = 0x8000, READWRITE = 0x04;

  // the desktop's icon list: Progman > SHELLDLL_DefView > SysListView32, or the same under a WorkerW
  public static IntPtr IconList() {
    IntPtr view = FindWindowEx(FindWindow("Progman", null), IntPtr.Zero, "SHELLDLL_DefView", null);
    if (view == IntPtr.Zero) {
      EnumWindows((h, l) => {
        IntPtr v = FindWindowEx(h, IntPtr.Zero, "SHELLDLL_DefView", null);
        if (v != IntPtr.Zero) { view = v; return false; }
        return true;
      }, IntPtr.Zero);
    }
    return view == IntPtr.Zero ? IntPtr.Zero : FindWindowEx(view, IntPtr.Zero, "SysListView32", null);
  }

  static string Json(string s) {
    var sb = new StringBuilder("\"");
    foreach (char c in s) {
      if (c == '"' || c == '\\') sb.Append('\\').Append(c);
      else if (c < 32) sb.AppendFormat("\\u{0:x4}", (int)c);
      else sb.Append(c);
    }
    return sb.Append('"').ToString();
  }

  public static string Icons(IntPtr list, List<string> why) {
    int count = (int)SendMessage(list, LVM_GETITEMCOUNT, IntPtr.Zero, IntPtr.Zero);
    why.Add("icons in the list: " + count);
    if (count <= 0) return "[]";
    uint pid;
    GetWindowThreadProcessId(list, out pid);
    IntPtr proc = OpenProcess(VM, false, pid);
    if (proc == IntPtr.Zero) { why.Add("couldn't open Explorer: " + Marshal.GetLastWin32Error()); return "[]"; }
    const int SIZE = 4096, TEXT_AT = 256;
    IntPtr buf = VirtualAllocEx(proc, IntPtr.Zero, (UIntPtr)SIZE, COMMIT | RESERVE, READWRITE);
    var sb = new StringBuilder("[");
    try {
      if (buf == IntPtr.Zero) { why.Add("couldn't lend a buffer in Explorer"); return "[]"; }
      UIntPtr io;
      int kept = 0;
      for (int i = 0; i < count && kept < 80; i++) {
        // where its picture is (LVIR_ICON), in the list's own coordinates
        byte[] rect = new byte[16];
        BitConverter.GetBytes(LVIR_ICON).CopyTo(rect, 0);
        WriteProcessMemory(proc, buf, rect, (UIntPtr)16, out io);
        if (SendMessage(list, LVM_GETITEMRECT, (IntPtr)i, buf) == IntPtr.Zero) continue;
        ReadProcessMemory(proc, buf, rect, (UIntPtr)16, out io);
        var tl = new POINT { X = BitConverter.ToInt32(rect, 0), Y = BitConverter.ToInt32(rect, 4) };
        var br = new POINT { X = BitConverter.ToInt32(rect, 8), Y = BitConverter.ToInt32(rect, 12) };
        ClientToScreen(list, ref tl);
        ClientToScreen(list, ref br);
        // its name: an LVITEMW (64-bit layout: iSubItem at 8, pszText at 24, cchTextMax at 32) pointing at our buffer
        byte[] item = new byte[64];
        BitConverter.GetBytes(0).CopyTo(item, 8);
        BitConverter.GetBytes((long)buf + TEXT_AT).CopyTo(item, 24);
        BitConverter.GetBytes(260).CopyTo(item, 32);
        WriteProcessMemory(proc, buf, item, (UIntPtr)64, out io);
        int chars = (int)SendMessage(list, LVM_GETITEMTEXTW, (IntPtr)i, buf);
        byte[] text = new byte[520];
        ReadProcessMemory(proc, buf + TEXT_AT, text, (UIntPtr)520, out io);
        string name = Encoding.Unicode.GetString(text, 0, Math.Max(0, Math.Min(chars, 259)) * 2);
        why.Add("  " + name + " at " + tl.X + "," + tl.Y + " " + (br.X - tl.X) + "x" + (br.Y - tl.Y));
        if (br.X - tl.X < 8) continue;
        if (kept++ > 0) sb.Append(',');
        sb.Append("{\"name\":").Append(Json(name)).Append(",\"x\":").Append(tl.X).Append(",\"y\":").Append(tl.Y)
          .Append(",\"w\":").Append(br.X - tl.X).Append(",\"h\":").Append(br.Y - tl.Y).Append('}');
      }
    } finally {
      if (buf != IntPtr.Zero) VirtualFreeEx(proc, buf, UIntPtr.Zero, RELEASE);
      CloseHandle(proc);
    }
    return sb.Append(']').ToString();
  }
}
"@
[void][CapriDesk]::SetProcessDPIAware() # physical pixels, like the window watcher's
$notes = New-Object 'System.Collections.Generic.List[string]'
$list = [CapriDesk]::IconList()
$notes.Add("icon list window: $list")
$json = if ($list -eq [IntPtr]::Zero) { '[]' } else { [CapriDesk]::Icons($list, $notes) }
if ($Why) { foreach ($line in $notes) { [Console]::Error.WriteLine($line) } }
$json
