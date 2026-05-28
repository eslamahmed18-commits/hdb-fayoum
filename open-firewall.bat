# فتح المنفذ 8080 — شغّل مرة واحدة كمسؤول (كليك يمين -> Run as administrator)
netsh advfirewall firewall add rule name="HDB Fayoum Targets TCP 8080" dir=in action=allow protocol=TCP localport=8080
Write-Host "تم — المنفذ 8080 مفتوح للشبكة المحلية" -ForegroundColor Green
pause
