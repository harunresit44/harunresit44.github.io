# Arka plan sahnesinin kare dizilerini videodan çıkarır.
#   kaynak\video\esp32.mp4    -> assets\img\sahne\esp32-01..60.webp
#   kaynak\video\arduino.mp4  -> assets\img\sahne\arduino-01..60.webp
#
# Kullanım (proje klasöründen):  powershell -File scripts\sahne-kare-cikar.ps1
# Gereken: ffmpeg (winget install Gyan.FFmpeg)
#
# Ne yapar: 10 sn'lik videodan saniyede 6 kare = 60 kare alır, ortadan kare kırpar,
# siyaha yakın tonları saf siyaha çeker (sayfaya "screen" ile karıştığı için zemin
# görünmez olsun), 600x600 webp yazar. Hedef: iki dizi toplamı yaklaşık 1-2 MB.
param(
  [int]$Quality = 66,
  # Kırpılan karenin genişliği (piksel). 0 = kare kırpma (yükseklik kadar, 1080p'de 1080).
  # Kart genişse (yandan bakınca kenarlar kesiliyorsa) büyüt; kare sonradan siyahla kareye tamamlanır.
  [int]$CropW = 0
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root "assets\img\sahne"
New-Item -ItemType Directory -Force $out | Out-Null

foreach ($name in @("esp32", "arduino")) {
  $src = Join-Path $root "kaynak\video\$name.mp4"
  if (-not (Test-Path $src)) { Write-Warning "$src yok, atlandi"; continue }
  Get-ChildItem $out -Filter "$name-*.webp" -ErrorAction SilentlyContinue | Remove-Item
  # Önce kırp (genişlik CropW ya da yükseklik kadar), sonra siyahla kareye tamamla, sonra ölçekle
  $cw = if ($CropW -gt 0) { "min(iw\,$CropW)" } else { "ih" }
  $vf = "fps=6,crop=${cw}:ih,pad=max(iw\,ih):max(iw\,ih):(ow-iw)/2:(oh-ih)/2:black," +
        "curves=all='0/0 0.07/0 1/1',scale=600:600"
  & ffmpeg -hide_banner -loglevel error -y -i $src `
    -vf $vf `
    -frames:v 60 -c:v libwebp -quality $Quality (Join-Path $out "$name-%02d.webp")
  $files = Get-ChildItem $out -Filter "$name-*.webp"
  $kb = [math]::Round((($files | Measure-Object Length -Sum).Sum) / 1KB)
  Write-Host ("{0}: {1} kare, {2} KB" -f $name, $files.Count, $kb)
}
