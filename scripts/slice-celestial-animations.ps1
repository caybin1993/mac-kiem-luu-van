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
    # Atlas có một lớp nền xám bán trong suốt phủ từng ô. Chỉ giữ alpha yếu
    # sát nét vẽ đậm để mép linh ảnh vẫn mềm mà nền giữa các nét biến mất.
    for($col=0;$col -lt 4;$col++){
      $left=$col*192
      $alpha=[byte[]]::new(192*192)
      for($y=4;$y -lt 188;$y++){
        for($x=4;$x -lt 188;$x++){$alpha[$y*192+$x]=$out.GetPixel($left+$x,$y).A}
      }
      for($y=4;$y -lt 188;$y++){
        for($x=4;$x -lt 188;$x++){
          $a=$alpha[$y*192+$x]
          if($a -ge 190){continue}
          $newAlpha=0
          if($a -gt 120){
            $nearArt=$false
            for($dy=-2;$dy -le 2 -and -not $nearArt;$dy++){
              for($dx=-2;$dx -le 2;$dx++){
                if($alpha[($y+$dy)*192+$x+$dx] -ge 175){$nearArt=$true;break}
              }
            }
            if($nearArt){$newAlpha=[int][Math]::Round($a*($a-120)/70)}
          }
          if($newAlpha -eq 0){$out.SetPixel($left+$x,$y,[Drawing.Color]::FromArgb(0))}
          else {
            $p=$out.GetPixel($left+$x,$y)
            $out.SetPixel($left+$x,$y,[Drawing.Color]::FromArgb($newAlpha,$p.R,$p.G,$p.B))
          }
        }
      }
    }
    try {$out.Save((Join-Path $dest ($names[$row]+'-sheet.png')),[Drawing.Imaging.ImageFormat]::Png)} finally {$out.Dispose()}
  }
} finally {$src.Dispose()}
Get-ChildItem $dest -Filter '*-sheet.png' | Select-Object Name,Length
