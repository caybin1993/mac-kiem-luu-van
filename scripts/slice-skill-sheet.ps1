param(
  [Parameter(Mandatory=$true)][string]$Src,
  [Parameter(Mandatory=$true)][string]$OutDir,
  [int]$Cols = 5,
  [int]$Rows = 2,
  [int]$OutSize = 128
)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$bmp = [System.Drawing.Bitmap]::FromFile($Src)
$W = $bmp.Width
$H = $bmp.Height

# Auto-detect background color from top-left corner and find exact row/col segments of bright icons
$bg = $bmp.GetPixel(2, 2)
function IsContentPixel($c) {
  $diff = [Math]::Abs($c.R - $bg.R) + [Math]::Abs($c.G - $bg.G) + [Math]::Abs($c.B - $bg.B)
  return $diff -gt 24
}

# Find horizontal bounding boxes (cols) and vertical bounding boxes (rows)
$rowActive = New-Object bool[] $H
for ($y = 0; $y -lt $H; $y++) {
  $cnt = 0
  for ($x = 0; $x -lt $W; $x += 4) {
    if (IsContentPixel ($bmp.GetPixel($x, $y))) { $cnt++ }
  }
  $rowActive[$y] = $cnt -gt 12
}

$colActive = New-Object bool[] $W
for ($x = 0; $x -lt $W; $x++) {
  $cnt = 0
  for ($y = 0; $y -lt $H; $y += 4) {
    if (IsContentPixel ($bmp.GetPixel($x, $y))) { $cnt++ }
  }
  $colActive[$x] = $cnt -gt 8
}

function GetSegments($active, $minLen) {
  $segs = @()
  $in = $false
  $start = 0
  for ($i = 0; $i -lt $active.Length; $i++) {
    if ($active[$i] -and -not $in) { $in = $true; $start = $i }
    elseif (-not $active[$i] -and $in) {
      $in = $false
      if (($i - $start) -ge $minLen) { $endIdx = $i - 1; $segs += ,@($start, $endIdx) }
    }
  }
  if ($in -and ($active.Length - $start) -ge $minLen) { $endIdx = $active.Length - 1; $segs += ,@($start, $endIdx) }
  return $segs
}

$rSegs = GetSegments $rowActive 80
$cSegs = GetSegments $colActive 80

if ($rSegs.Count -ne $Rows -or $cSegs.Count -ne $Cols) {
  Write-Warning "Auto-detect got $($cSegs.Count)x$($rSegs.Count), falling back to outer bounds"
  $minY = 0; while ($minY -lt $H -and -not $rowActive[$minY]) { $minY++ }
  $maxY = $H - 1; while ($maxY -gt 0 -and -not $rowActive[$maxY]) { $maxY-- }
  $minX = 0; while ($minX -lt $W -and -not $colActive[$minX]) { $minX++ }
  $maxX = $W - 1; while ($maxX -gt 0 -and -not $colActive[$maxX]) { $maxX-- }
  $rSegs = @()
  $cSegs = @()
  $cw = ($maxX - $minX) / $Cols
  $ch = ($maxY - $minY) / $Rows
  for ($r = 0; $r -lt $Rows; $r++) { $rSegs += ,@([int]($minY + $r * $ch), [int]($minY + ($r + 1) * $ch - 1)) }
  for ($c = 0; $c -lt $Cols; $c++) { $cSegs += ,@([int]($minX + $c * $cw), [int]($minX + ($c + 1) * $cw - 1)) }
}

$idx = 1
for ($r = 0; $r -lt $Rows; $r++) {
  for ($c = 0; $c -lt $Cols; $c++) {
    $x0 = $cSegs[$c][0]; $x1 = $cSegs[$c][1]
    $y0 = $rSegs[$r][0]; $y1 = $rSegs[$r][1]
    $sw = $x1 - $x0 + 1
    $sh = $y1 - $y0 + 1
    # Trim 4px inside thin ornate corner frame so icon looks super clean in rounded HUD slots
    $padX = [int]($sw * 0.03)
    $padY = [int]($sh * 0.03)
    $srcRect = New-Object System.Drawing.Rectangle ($x0 + $padX), ($y0 + $padY), ($sw - 2 * $padX), ($sh - 2 * $padY)
    $dst = New-Object System.Drawing.Bitmap $OutSize, $OutSize
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.DrawImage($bmp, (New-Object System.Drawing.Rectangle 0, 0, $OutSize, $OutSize), $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    $outPath = Join-Path $OutDir "$idx.png"
    $dst.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dst.Dispose()
    $idx++
  }
}
$bmp.Dispose()
Write-Output "Sliced $($idx - 1) icons into $OutDir"
