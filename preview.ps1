param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$RootPath = [System.IO.Path]::GetFullPath($PSScriptRoot)

$MimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'
  '.vcf'  = 'text/vcard; charset=utf-8'
}

$Listener = New-Object System.Net.HttpListener
$Prefix = "http://localhost:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "Web CV preview server listening at $Prefix" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop." -ForegroundColor Yellow

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $RequestPath = $Context.Request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($RequestPath)) {
      $RequestPath = 'index.html'
    }

    $Candidate = [System.IO.Path]::GetFullPath((Join-Path $RootPath $RequestPath))
    $Response = $Context.Response

    if (-not $Candidate.StartsWith($RootPath, [System.StringComparison]::OrdinalIgnoreCase)) {
      $Response.StatusCode = 403
      $Response.Close()
      continue
    }

    if (Test-Path -LiteralPath $Candidate -PathType Leaf) {
      $Ext = [System.IO.Path]::GetExtension($Candidate).ToLowerInvariant()
      $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
      $Bytes = [System.IO.File]::ReadAllBytes($Candidate)
      $Response.ContentType = $ContentType
      $Response.ContentLength64 = $Bytes.Length
      $Response.StatusCode = 200
      $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    } else {
      $NotFound = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
      $Response.StatusCode = 404
      $Response.ContentType = 'text/plain; charset=utf-8'
      $Response.OutputStream.Write($NotFound, 0, $NotFound.Length)
    }

    $Response.Close()
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
