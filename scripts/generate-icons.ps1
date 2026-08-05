# Generates the app icon (pink squircle + bold "F") at the sizes needed for
# home-screen install, using System.Drawing since this machine has no Node/Python.
Add-Type -AssemblyName System.Drawing

function New-AppIcon {
  param([int]$Size, [string]$Path)

  $bmp = New-Object System.Drawing.Bitmap $Size, $Size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias

  $radius = $Size * 0.22
  $d = $radius * 2
  $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
  $gp.AddArc(0, 0, $d, $d, 180, 90)
  $gp.AddArc($Size - $d, 0, $d, $d, 270, 90)
  $gp.AddArc($Size - $d, $Size - $d, $d, $d, 0, 90)
  $gp.AddArc(0, $Size - $d, $d, $d, 90, 90)
  $gp.CloseFigure()

  $colorTop = [System.Drawing.Color]::FromArgb(255, 92, 158)    # --pink-500
  $colorBottom = [System.Drawing.Color]::FromArgb(209, 36, 122)  # --pink-700
  $rect = New-Object System.Drawing.Rectangle 0, 0, $Size, $Size
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $colorTop, $colorBottom, 90)
  $g.FillPath($brush, $gp)

  $fontSize = $Size * 0.5
  $font = New-Object System.Drawing.Font("Segoe UI", $fontSize, [System.Drawing.FontStyle]::Bold)
  $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $textRect = New-Object System.Drawing.RectangleF(0, ($Size * -0.03), $Size, $Size)
  $g.DrawString("F", $font, $white, $textRect, $format)

  $bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
}

$iconsDir = Join-Path (Split-Path -Parent $PSScriptRoot) "icons"
New-Item -ItemType Directory -Force -Path $iconsDir | Out-Null

New-AppIcon -Size 512 -Path (Join-Path $iconsDir "icon-512.png")
New-AppIcon -Size 192 -Path (Join-Path $iconsDir "icon-192.png")
New-AppIcon -Size 180 -Path (Join-Path $iconsDir "apple-touch-icon.png")
New-AppIcon -Size 32 -Path (Join-Path $iconsDir "favicon-32.png")

Write-Output "Icons generated in $iconsDir"
