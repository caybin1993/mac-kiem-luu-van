param([string]$ProjectRoot=(Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$dir=Join-Path $ProjectRoot 'assets\ui\feature-icons'
$names=@('bag','weapons','cultivation','flying-sword','quest','alchemy','character','friends','festival','rank','gift','mail','sound','settings','auto','sun','moon','cloud','rain','thunder','mist','snow','wind','dragon','treasure')
$source=[Drawing.Bitmap]::new((Join-Path $dir 'atlas-original.png'))
$tile=64; $inner=60; $threshold=150
try {
  for($i=0;$i -lt $names.Count;$i++){
    $col=$i%5; $row=[int][Math]::Floor($i/5)
    $left=[int][Math]::Floor($source.Width*$col/5)
    $right=[int][Math]::Floor($source.Width*($col+1)/5)
    $top=[int][Math]::Floor($source.Height*$row/5)
    $bottom=[int][Math]::Floor($source.Height*($row+1)/5)
    $scale=[Math]::Min($inner/($right-$left),$inner/($bottom-$top))
    $w=[int][Math]::Floor(($right-$left)*$scale);$h=[int][Math]::Floor(($bottom-$top)*$scale)
    $dx=[int][Math]::Floor(($tile-$w)/2);$dy=[int][Math]::Floor(($tile-$h)/2)
    $icon=[Drawing.Bitmap]::new($tile,$tile,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      $opaque=0
      for($y=0;$y -lt $h;$y++){for($x=0;$x -lt $w;$x++){
        $sx=$left+[int][Math]::Floor(($x+.5)*($right-$left)/$w)
        $sy=$top+[int][Math]::Floor(($y+.5)*($bottom-$top)/$h)
        $p=$source.GetPixel($sx,$sy)
        if($p.A -lt $threshold){continue}
        $icon.SetPixel($dx+$x,$dy+$y,[Drawing.Color]::FromArgb(255,$p.R,$p.G,$p.B))
        $opaque++
      }}
      if($opaque -lt 100){throw "Icon rong: $($names[$i])"}
      $icon.Save((Join-Path $dir "$($names[$i]).png"),[Drawing.Imaging.ImageFormat]::Png)
      Write-Output "$($names[$i]): $opaque px"
    }finally{$icon.Dispose()}
  }
}finally{$source.Dispose()}
