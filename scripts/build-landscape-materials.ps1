param([string]$ProjectRoot=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$src=Join-Path $ProjectRoot '.studio-data/map-repaint-source'
$terrain=Join-Path $ProjectRoot 'assets/terrain/realm-materials'
$props=Join-Path $ProjectRoot 'assets/props/realm-materials'
New-Item -ItemType Directory -Force -Path $terrain,$props | Out-Null
$names=@('meadow','bamboo','petals','marsh','cave','obsidian','sand','frost','lava','jade','ruins','cloud','astral','sea','blood','abyss')
$propNames=@('ancient-pine','bamboo-cluster','cherry-tree','swamp-willow','ice-crystals','amethyst-geode','ore-boulder','snow-pine','lava-rock','jade-seal','ruin-column','jade-lantern','star-obelisk','sea-coral','blood-tree','demon-pillar')
function Read-Original($name){
 $file=Join-Path $src "$name-original.png"
 $chunks=@(Get-ChildItem -LiteralPath $src -Filter "$name-chunk-*.b64" | Sort-Object Name)
 if($chunks.Count){$s=($chunks | ForEach-Object {[IO.File]::ReadAllText($_.FullName).Trim()}) -join '';[IO.File]::WriteAllBytes($file,[Convert]::FromBase64String($s))}
 return [Drawing.Bitmap]::new($file)
}
function Graphics-For($image){$g=[Drawing.Graphics]::FromImage($image);$g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::NearestNeighbor;$g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::Half;$g.CompositingMode=[Drawing.Drawing2D.CompositingMode]::SourceCopy;return $g}
function Crop-Cell($img,$i){$x=[int][Math]::Floor(($i%4)*$img.Width/4);$y=[int][Math]::Floor([Math]::Floor($i/4)*$img.Height/4);$x2=[int][Math]::Floor((($i%4)+1)*$img.Width/4);$y2=[int][Math]::Floor(([Math]::Floor($i/4)+1)*$img.Height/4);return [Drawing.Rectangle]::new($x,$y,$x2-$x,$y2-$y)}
# Chroma key only the generated magenta backdrop; preserve pink flowers and purple crystals.
Add-Type -ReferencedAssemblies @([Drawing.Bitmap].Assembly.Location,[Drawing.Color].Assembly.Location) -TypeDefinition @'
using System;
using System.Drawing;
public static class RealmChroma {
 public static Rectangle Key(Bitmap b) {int x0=b.Width,y0=b.Height,x1=-1,y1=-1; bool[,] mask=new bool[b.Width,b.Height];
  for(int y=0;y<b.Height;y++)for(int x=0;x<b.Width;x++){Color c=b.GetPixel(x,y);int min=Math.Min(c.R,c.B);mask[x,y]=min>210 && c.G<45 && Math.Abs(c.R-c.B)<45;}
  for(int y=0;y<b.Height;y++)for(int x=0;x<b.Width;x++){Color c=b.GetPixel(x,y);int min=Math.Min(c.R,c.B);bool edge=false;for(int dy=-2;dy<=2&&!edge;dy++)for(int dx=-2;dx<=2;dx++){int xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=b.Width||yy>=b.Height||mask[xx,yy]){edge=true;break;}}
   bool key=mask[x,y]||(edge&&min>95&&c.G<min*.34&&Math.Abs(c.R-c.B)<75);
   if(key){b.SetPixel(x,y,Color.Transparent);}else{if(c.A>0){x0=Math.Min(x0,x);y0=Math.Min(y0,y);x1=Math.Max(x1,x);y1=Math.Max(y1,y);}}}
  return x1<x0?new Rectangle(0,0,b.Width,b.Height):new Rectangle(x0,y0,x1-x0+1,y1-y0+1);
 }
}
'@
$gImg=Read-Original 'ground';$pImg=Read-Original 'props';$groundAtlas=[Drawing.Bitmap]::new(768,768);$propAtlas=[Drawing.Bitmap]::new(768,768,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$ga=Graphics-For $groundAtlas;$pa=Graphics-For $propAtlas;$pa.Clear([Drawing.Color]::Transparent)
try{
 for($i=0;$i -lt 16;$i++){
  $rect=Crop-Cell $gImg $i;$rect.Inflate(-4,-4);$tile=[Drawing.Bitmap]::new(192,192);$g=Graphics-For $tile;$g.DrawImage($gImg,[Drawing.Rectangle]::new(0,0,192,192),$rect,[Drawing.GraphicsUnit]::Pixel);$g.Dispose();$tile.Save((Join-Path $terrain ($names[$i]+'.png')),[Drawing.Imaging.ImageFormat]::Png);$ga.DrawImageUnscaled($tile,($i%4)*192,[Math]::Floor($i/4)*192);$tile.Dispose()
  $rect=Crop-Cell $pImg $i;$raw=$pImg.Clone($rect,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$bounds=[RealmChroma]::Key($raw);$cell=[Drawing.Bitmap]::new(192,192,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$g=Graphics-For $cell;$g.Clear([Drawing.Color]::Transparent);$s=[Math]::Min(174/$bounds.Width,172/$bounds.Height);$w=[int][Math]::Round($bounds.Width*$s);$h=[int][Math]::Round($bounds.Height*$s);$g.DrawImage($raw,[Drawing.Rectangle]::new([int]((192-$w)/2),178-$h,$w,$h),$bounds,[Drawing.GraphicsUnit]::Pixel);$g.Dispose();$raw.Dispose();$cell.Save((Join-Path $props ($propNames[$i]+'.png')),[Drawing.Imaging.ImageFormat]::Png);$pa.DrawImageUnscaled($cell,($i%4)*192,[Math]::Floor($i/4)*192);$cell.Dispose()
 }
 $ga.Dispose();$pa.Dispose();$groundAtlas.Save((Join-Path $ProjectRoot 'assets/terrain/realm-ground-atlas.png'),[Drawing.Imaging.ImageFormat]::Png);$propAtlas.Save((Join-Path $ProjectRoot 'assets/props/realm-prop-atlas.png'),[Drawing.Imaging.ImageFormat]::Png)
}finally{$gImg.Dispose();$pImg.Dispose();$groundAtlas.Dispose();$propAtlas.Dispose()}
Write-Host '16 ground tiles and 16 props generated; both 768x768 atlases saved.'
