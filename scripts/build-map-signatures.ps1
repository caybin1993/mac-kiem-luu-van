param([string]$ProjectRoot=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$source=Join-Path $ProjectRoot '.studio-data/map-repaint-source';$output=Join-Path $ProjectRoot 'assets/props/map-signatures'
New-Item -ItemType Directory -Force -Path $output | Out-Null
$ids=@('village','tea','pine','marsh','sakura','echo','town','valley','ink','mine','gorge','heart','lotus','dragon','city','frost','ember','swordTomb','trang_vien','loi_dai','dewGrove','bambooHollow','saltDunes','moonLake','fungalVault','bronzeCourt','cloudTerrace','starSanctum','heavenIsle','emeraldSea','ancientSwords','astralPalace','nineHeavens','dawnSealTerrace','glassTideBasin','emberBellMonastery','voidInkArchive','originPrismCourt','frontierCity','spiritCity','demonCity','ma_mon_quan','huyet_sa_hoang','u_minh_ma_uyen','van_moc_khe','u_truc_tieu_canh','ngan_nguyet_do','huyen_tinh_dong')
Add-Type -ReferencedAssemblies @([Drawing.Bitmap].Assembly.Location,[Drawing.Color].Assembly.Location) -TypeDefinition @'
using System;
using System.Drawing;
public static class SignatureCrop {
 static bool Green(Color c) {return c.G>175 && c.G-c.R>115 && c.G-c.B>115 && c.R<95 && c.B<95;}
 public static int[] Boundaries(Bitmap b,bool columns){int major=columns?b.Width:b.Height,minor=columns?b.Height:b.Width;int[] r=new int[5];r[4]=major;for(int i=1;i<4;i++){int expected=major*i/4,best=expected;double score=Double.MaxValue;for(int p=expected-65;p<=expected+65;p++){if(p<=0||p>=major)continue;int occupied=0;for(int q=0;q<minor;q+=2){Color c=columns?b.GetPixel(p,q):b.GetPixel(q,p);if(!Green(c))occupied++;}double s=occupied+Math.Abs(p-expected)*.035;if(s<score){score=s;best=p;}}r[i]=best;}return r;}
 public static Rectangle Key(Bitmap b){int x0=b.Width,y0=b.Height,x1=-1,y1=-1;bool[,] mask=new bool[b.Width,b.Height];for(int y=0;y<b.Height;y++)for(int x=0;x<b.Width;x++)mask[x,y]=Green(b.GetPixel(x,y));
  for(int y=0;y<b.Height;y++)for(int x=0;x<b.Width;x++){Color c=b.GetPixel(x,y);bool edge=false;for(int dy=-2;dy<=2&&!edge;dy++)for(int dx=-2;dx<=2;dx++){int xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=b.Width||yy>=b.Height||mask[xx,yy]){edge=true;break;}}
   bool key=mask[x,y]||(edge&&c.G>100&&c.G-c.R>70&&c.G-c.B>75);if(key)b.SetPixel(x,y,Color.Transparent);else{if(c.A>0){x0=Math.Min(x0,x);y0=Math.Min(y0,y);x1=Math.Max(x1,x);y1=Math.Max(y1,y);}}}
  if(x1<x0)throw new Exception("Empty sprite");return new Rectangle(x0,y0,x1-x0+1,y1-y0+1);}
}
'@
for($k=1;$k -le 3;$k++){
 $file=Join-Path $source "signature-$k-original.png";$chunks=@(Get-ChildItem -LiteralPath $source -Filter "signature-$k-chunk-*.b64" | Sort-Object Name);if($chunks.Count){$s=($chunks | ForEach-Object {[IO.File]::ReadAllText($_.FullName).Trim()}) -join '';[IO.File]::WriteAllBytes($file,[Convert]::FromBase64String($s))}
 $img=[Drawing.Bitmap]::new($file);try{$xs=[SignatureCrop]::Boundaries($img,$true);$ys=[SignatureCrop]::Boundaries($img,$false);Write-Host "Atlas $k : X $xs / Y $ys";
 for($i=0;$i -lt 16;$i++){$col=$i%4;$row=[int][Math]::Floor($i/4);$rect=[Drawing.Rectangle]::new($xs[$col],$ys[$row],$xs[$col+1]-$xs[$col],$ys[$row+1]-$ys[$row]);$raw=$img.Clone($rect,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$bounds=[SignatureCrop]::Key($raw);$cell=[Drawing.Bitmap]::new(192,192,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$g=[Drawing.Graphics]::FromImage($cell);$g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::NearestNeighbor;$g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::Half;$g.CompositingMode=[Drawing.Drawing2D.CompositingMode]::SourceCopy;$g.Clear([Drawing.Color]::Transparent);$s=[Math]::Min(176/$bounds.Width,172/$bounds.Height);$w=[int][Math]::Round($bounds.Width*$s);$h=[int][Math]::Round($bounds.Height*$s);$g.DrawImage($raw,[Drawing.Rectangle]::new([int]((192-$w)/2),178-$h,$w,$h),$bounds,[Drawing.GraphicsUnit]::Pixel);$g.Dispose();$raw.Dispose();$cell.Save((Join-Path $output ($ids[($k-1)*16+$i]+'.png')),[Drawing.Imaging.ImageFormat]::Png);$cell.Dispose()}
 }finally{$img.Dispose()}
}
Write-Host '48 map-specific RGBA sprites saved.'
