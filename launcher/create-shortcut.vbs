' Create Desktop Shortcut for Fox Fuel Manager
' Run this script once to create a shortcut on the desktop

Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

' Get paths
desktopPath = WshShell.SpecialFolders("Desktop")
launcherPath = fso.GetParentFolderName(WScript.ScriptFullName)
batchPath = launcherPath & "\run-launcher.bat"

' Create shortcut
Set shortcut = WshShell.CreateShortcut(desktopPath & "\Fox Fuel Manager.lnk")
shortcut.TargetPath = batchPath
shortcut.WorkingDirectory = launcherPath
shortcut.Description = "Launch Fox Fuel Fleet Management System"
shortcut.WindowStyle = 7  ' Minimized
shortcut.Save

MsgBox "Desktop shortcut created!" & vbCrLf & vbCrLf & "You can now double-click 'Fox Fuel Manager' on your desktop to start the application.", vbInformation, "Fox Fuel Manager"
