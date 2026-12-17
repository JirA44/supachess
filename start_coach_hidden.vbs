' Lance supa_coach_server.py sans fenetre (WScript.Shell.Run mode 0).
' Wait=False : serve.bat peut enchaîner le serveur HTTP.
' Meme mecanisme que D:\Code\shared\run_hidden.vbs, sans bloquer l'appelant.
Option Explicit
Dim sh, fso, dir, cmd, logp, pythonExe
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
logp = dir & "\supa_coach.log"
pythonExe = "D:\AI-Tools\Python\python.exe"
cmd = "cmd /c set SUPA_COACH_OLLAMA_MODEL=qwen3.5:4b&& cd /d """ & dir & """ && """ & pythonExe & """ -u supa_coach_server.py 1>> """ & logp & """ 2>&1"
sh.Run cmd, 0, False
