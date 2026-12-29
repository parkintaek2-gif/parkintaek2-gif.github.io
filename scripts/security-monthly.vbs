Set s = CreateObject("WScript.Shell")
s.CurrentDirectory = "C:\Users\User\Documents\GitHub\dataeconomics"
WScript.Quit s.Run("""C:\Program Files\nodejs\node.exe"" --env-file=.env scripts\security-monthly.mjs --" & ChrW(&HBCF4) & ChrW(&HB0B8) & ChrW(&HB2E4), 0, True)
