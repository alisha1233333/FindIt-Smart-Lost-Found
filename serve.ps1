# FindIt - tiny local web server (no install needed). Put this file in the FindIt folder.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8080
$types = @{
  '.html'='text/html; charset=utf-8'; '.css'='text/css'; '.js'='application/javascript';
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.svg'='image/svg+xml';
  '.woff2'='font/woff2'; '.woff'='font/woff'; '.ttf'='font/ttf'
}
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$port/")
try { $l.Start() } catch {
  Write-Host "Port $port is busy. Close other servers and try again."
  exit
}
Write-Host "FindIt is running at http://localhost:$port/index.html"
Write-Host "Keep this window open. Close it to stop the server."
Start-Process "http://localhost:$port/index.html"
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = [uri]::UnescapeDataString($c.Request.Url.LocalPath).TrimStart('/')
  if ($p -eq '') { $p = 'index.html' }
  $f = Join-Path $root ($p -replace '/', '\')
  if ((Test-Path $f -PathType Leaf) -and ($f.StartsWith($root))) {
    $ext = [IO.Path]::GetExtension($f).ToLower()
    $ct = $types[$ext]
    if (-not $ct) { $ct = 'application/octet-stream' }
    $b = [IO.File]::ReadAllBytes($f)
    $c.Response.ContentType = $ct
    $c.Response.ContentLength64 = $b.Length
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else {
    $c.Response.StatusCode = 404
  }
  $c.Response.Close()
}
