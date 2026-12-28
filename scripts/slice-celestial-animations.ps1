# Cắt atlas gốc thành 6 sheet RGBA, mỗi sheet 4 frame x 192. Không sửa atlas gốc.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root=Split-Path $PSScriptRoot -Parent
$dir=Join-Path $root 'assets/vfx/celestial-v5'
$dest=Join-Path $dir 'animated'
New-Item -ItemType Directory -Path $dest -Force | Out-Null
$src=[Drawing.Bitmap]::FromFile((Join-Path $dir 'source-animation-atlas.png'))
try {
  if($src.Width -ne 1024 -or $src.Height -ne 1536){throw 'Atlas phải là 1024x1536, lưới 4x6'}
  $names=@('dragon','phoenix','lightning','sword','fire-dragon','formation')
  for($row=0;$row -lt 6;$row++){
    $out=[Drawing.Bitmap]::new(768,192,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g=[Drawing.Graphics]::FromImage($out)
    try {
      $g.Clear([Drawing.Color]::Transparent)
      $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
      $g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::Half
      $g.CompositingMode=[Drawing.Drawing2D.CompositingMode]::SourceCopy
      for($col=0;$col -lt 4;$col++){
        $part=$src.Clone([Drawing.Rectangle]::new($col*256,$row*256,256,256),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try {$g.DrawImage($part,[Drawing.Rectangle]::new($col*192+4,4,184,184))} finally {$part.Dispose()}
      }
    } finally {$g.Dispose()}
    try {$out.Save((Join-Path $dest ($names[$row]+'-sheet.png')),[Drawing.Imaging.ImageFormat]::Png)} finally {$out.Dispose()}
  }
} finally {$src.Dispose()}
Get-ChildItem $dest -Filter '*-sheet.png' | Select-Object Name,Length
