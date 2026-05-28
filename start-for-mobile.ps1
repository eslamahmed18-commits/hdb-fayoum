# تشغيل التطبيق للموبايل — فرع الفيوم
# شغّل بالدبل كليك: start-for-mobile.bat
# (لو فشل فتح الجدار الناري: كليك يمين -> تشغيل كمسؤول)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Get-LanIPs {
  $ips = @()
  try {
    $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop |
      Where-Object {
        $_.IPAddress -notlike '127.*' -and
        $_.IPAddress -notlike '169.254.*' -and
        $_.PrefixOrigin -ne 'WellKnown'
      } |
      ForEach-Object { $_.IPAddress } |
      Select-Object -Unique
  } catch {
    $ips = @()
  }
  # تفضيل شبكة الواي‑فاي المنزلية/المكتب 192.168.x.x
  $wifi = $ips | Where-Object { $_ -like '192.168.*' }
  if ($wifi) { return $wifi }
  return $ips | Where-Object { $_ -notlike '172.*' }
}

function Ensure-FirewallRule {
  $ruleName = 'HDB Fayoum Targets TCP 8080'
  $existing = netsh advfirewall firewall show rule name="$ruleName" 2>$null
  if ($existing -match 'No rules') {
    Write-Host "فتح المنفذ 8080 في جدار الحماية..." -ForegroundColor Cyan
    netsh advfirewall firewall add rule name="$ruleName" dir=in action=allow protocol=TCP localport=8080 | Out-Null
    if ($LASTEXITCODE -eq 0) {
      Write-Host "  تم فتح المنفذ 8080" -ForegroundColor Green
    } else {
      Write-Host "  تعذّر فتح الجدار الناري — شغّل الملف كمسؤول (Run as administrator)" -ForegroundColor Red
    }
  }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  HDB Targets — تشغيل للموبايل" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Ensure-FirewallRule

Write-Host "[1/2] بناء نسخة الإنتاج..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host ""
Write-Host "[2/2] تشغيل السيرفر على المنفذ 8080..." -ForegroundColor Cyan
Write-Host ""

$ips = Get-LanIPs
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  افتح من الموبايل (نفس شبكة الواي‑فاي):" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""
if ($ips) {
  foreach ($ip in $ips) {
    Write-Host "  >>>  http://${ip}:8080  <<<" -ForegroundColor Black -BackgroundColor Green
    Write-Host ""
  }
} else {
  Write-Host "  لم يُعثر على IP — نفّذ: ipconfig" -ForegroundColor Red
}
Write-Host "  لا تستخدم 192.168.1.10 إلا لو هو IP جهازك فعلاً!" -ForegroundColor Gray
Write-Host ""
Write-Host "  Android: Chrome -> تثبيت / اضافة للشاشة الرئيسية" -ForegroundColor Gray
Write-Host "  iPhone: Safari -> Add to Home Screen" -ForegroundColor Gray
Write-Host ""
Write-Host "  اترك هذه النافذة مفتوحة." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

npm run preview
