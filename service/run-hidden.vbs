' Launches the AI Engineer Coach dashboard server with no visible window.
' Locates the repo relative to this script, so it has no hardcoded paths.
Dim fso, shell, serviceDir, repoRoot
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
serviceDir = fso.GetParentFolderName(WScript.ScriptFullName)
repoRoot = fso.GetParentFolderName(serviceDir)
shell.CurrentDirectory = repoRoot
' 0 = hidden window, False = don't wait for it to exit.
shell.Run "cmd /c node service\server.mjs >> service\server.log 2>&1", 0, False
