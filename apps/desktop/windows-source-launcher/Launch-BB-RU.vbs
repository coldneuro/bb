Option Explicit

Dim files, shell, root, launcher
Set files = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
root = files.GetParentFolderName(WScript.ScriptFullName)
launcher = files.BuildPath(root, "Launch-BB-RU.cmd")

If Not files.FileExists(launcher) Or _
   Not files.FileExists(files.BuildPath(root, "bb-0.52.1\apps\desktop\dist\main.js")) Or _
   Not files.FileExists(files.BuildPath(root, "bb-0.52.1\packages\bb-app\dist\bb.js")) Or _
   Not files.FileExists(files.BuildPath(root, "node22\bin\node.exe")) Then
  MsgBox "The bb RU build or its Node runtime could not be found in " & root, vbExclamation, "bb RU"
  WScript.Quit 1
End If

shell.Run Chr(34) & launcher & Chr(34), 0, False
