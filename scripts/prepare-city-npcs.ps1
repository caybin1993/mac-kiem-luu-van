param([string]$ProjectRoot=(Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$dir=Join-Path $ProjectRoot 'assets\npcs-city'
$sets=@(
 @{atlas='city-atlas';cols=5;rows=4;ids=@('town-smith','town-alchemist','town-merchant','town-swordmaster','town-chief','city-smith','city-alchemist','city-elder','city-merchant','city-swordmaster','frontierCity-elder','frontierCity-smith','frontierCity-alchemist','frontierCity-merchant','frontierCity-chief','spiritCity-elder','spiritCity-smith','spiritCity-alchemist','spiritCity-merchant','spiritCity-swordmaster')},
 @{atlas='guide-atlas';cols=3;rows=3;ids=@('village-guide','town-guide','city-guide','frontierCity-guide','spiritCity-guide','demonCity-guide','ma_mon_quan-guide','ma_mon_quan-chief','ma_mon_quan-merchant')}
)
foreach($set in $sets){
 $bmp=[Drawing.Bitmap]::new((Join-Path $dir ($set.atlas+'.png')))
 try{
  for($i=0;$i -lt $set.ids.Count;$i++){
   $c=$i%$set.cols;$r=[int][Math]::Floor($i/$set.cols)
   $x0=[int][Math]::Floor($bmp.Width*$c/$set.cols);$x1=[int][Math]::Floor($bmp.Width*($c+1)/$set.cols)
   $y0=[int][Math]::Floor($bmp.Height*$r/$set.rows);$y1=[int][Math]::Floor($bmp.Height*($r+1)/$set.rows)
   # Giữ nguyên tỷ lệ, chân tại cạnh dưới ảnh; không phóng méo hoặc lật dọc.
   $scale=[Math]::Min(76/($x1-$x0),92/($y1-$y0))
   $w=[int][Math]::Floor(($x1-$x0)*$scale);$h=[int][Math]::Floor(($y1-$y0)*$scale)
   $dx=[int][Math]::Floor((80-$w)/2);$dy=94-$h
   $out=[Drawing.Bitmap]::new(80,96,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
   try{
    $count=0
    for($y=0;$y -lt $h;$y++){for($x=0;$x -lt $w;$x++){
     $p=$bmp.GetPixel($x0+[int][Math]::Floor(($x+.5)*($x1-$x0)/$w),$y0+[int][Math]::Floor(($y+.5)*($y1-$y0)/$h))
     if($p.A -lt 145){continue}
     $out.SetPixel($dx+$x,$dy+$y,[Drawing.Color]::FromArgb(255,$p.R,$p.G,$p.B));$count++
    }}
    if($count -lt 500){throw "NPC trong: $($set.ids[$i])"}
    $out.Save((Join-Path $dir ($set.ids[$i]+'.png')),[Drawing.Imaging.ImageFormat]::Png)
    Write-Output "$($set.ids[$i]): $count px"
   }finally{$out.Dispose()}
  }
 }finally{$bmp.Dispose()}
}
