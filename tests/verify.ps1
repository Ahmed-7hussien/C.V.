$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Failures = New-Object System.Collections.Generic.List[string]

function Assert-True([bool]$Condition, [string]$Message) {
  if ($Condition) {
    Write-Host "[PASS] $Message" -ForegroundColor Green
  } else {
    Write-Host "[FAIL] $Message" -ForegroundColor Red
    $Failures.Add($Message)
  }
}

# 1. Required files exist
$RequiredFiles = @(
  'index.html',
  'preview.ps1',
  'README.md',
  'data/cv-data.json',
  'data/cv-data.js',
  'css/tokens.css',
  'css/main.css',
  'css/components.css',
  'css/print.css',
  'js/utils.js',
  'js/qrcode.js',
  'js/vcard.js',
  'js/renderer.js',
  'js/app.js'
)

foreach ($rel in $RequiredFiles) {
  $full = Join-Path $Root $rel
  Assert-True (Test-Path -LiteralPath $full -PathType Leaf) "File exists: $rel"
}

# 2. JSON parses and matches cv-data.js
$JsonPath = Join-Path $Root 'data/cv-data.json'
$JsPath = Join-Path $Root 'data/cv-data.js'
$JsonRaw = Get-Content -LiteralPath $JsonPath -Raw -Encoding UTF8
$Data = $JsonRaw | ConvertFrom-Json

Assert-True ($Data.profile.fullName -eq 'Ahmed Mohamed Hussein Ali') "Profile name matches source PDF"
Assert-True ($Data.profile.email -eq 'ahmed_auditor@live.com') "Profile email matches source PDF"
Assert-True ($Data.profile.phone -eq '+201000730024') "Profile phone matches source PDF"

$JsRaw = Get-Content -LiteralPath $JsPath -Raw -Encoding UTF8
$Idx = $JsRaw.IndexOf('window.__CV_DATA__ = ')
Assert-True ($Idx -ge 0) "cv-data.js defines window.__CV_DATA__"
$JsPayload = $JsRaw.Substring($Idx + 'window.__CV_DATA__ = '.Length).Trim().TrimEnd(';')
$JsNorm = ($JsPayload | ConvertFrom-Json | ConvertTo-Json -Depth 20 -Compress)
$JsonNorm = ($Data | ConvertTo-Json -Depth 20 -Compress)
Assert-True ($JsNorm -eq $JsonNorm) "cv-data.json and cv-data.js are strictly synchronized"

# 3. Reverse-chronological order & no duplicate bullets
$Dates = $Data.experience | ForEach-Object { $_.startDate }
Assert-True (($Dates -join ',') -eq '2011-03,2007-05,2006-07') "Experience entries are strictly reverse-chronological ($($Dates -join ', '))"

foreach ($role in ($Data.experience + $Data.training)) {
  $UniqueCount = ($role.bullets | Select-Object -Unique).Count
  Assert-True ($UniqueCount -eq $role.bullets.Count) "No duplicate bullets in role: $($role.id)"
}

# 4. HTML asset references resolve
$HtmlRaw = Get-Content -LiteralPath (Join-Path $Root 'index.html') -Raw -Encoding UTF8
$AssetMatches = [regex]::Matches($HtmlRaw, '(?:href|src)="\./([^"]+)"')
foreach ($m in $AssetMatches) {
  $RelAsset = $m.Groups[1].Value
  Assert-True (Test-Path -LiteralPath (Join-Path $Root $RelAsset) -PathType Leaf) "HTML referenced asset exists: $RelAsset"
}

# 5. Compact vCard byte length fits within QR Version 14-M capacity (<= 362 bytes)
$CompactVCard = @(
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:Ali;Ahmed;;;',
  "FN:$($Data.profile.fullName)",
  "TITLE:$($Data.experience[0].title)",
  'ORG:GAFI',
  "TEL;CELL:$($Data.profile.phone)",
  "EMAIL;INTERNET:$($Data.profile.email)",
  'ADR:;;Maadi;Cairo;;Egypt',
  "URL:$($Data.profile.linkedin)",
  'END:VCARD'
) -join "`r`n"
$VCardBytes = [System.Text.Encoding]::UTF8.GetByteCount($CompactVCard)
Assert-True ($VCardBytes -le 362) "Compact vCard payload ($VCardBytes bytes) fits within QR Version 14-M (<= 362 bytes)"

if ($Failures.Count -gt 0) {
  Write-Host "`nVerification failed with $($Failures.Count) error(s)." -ForegroundColor Red
  exit 1
}

Write-Host "`nAll static verification checks passed!" -ForegroundColor Green
exit 0
