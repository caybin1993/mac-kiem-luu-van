param([Parameter(Mandatory=$true)][string]$SourceFolder)
# Mechanical extraction of generated atlas panels/sprites into the runtime asset structure.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$src=(Resolve-Path -LiteralPath $SourceFolder).Path
$dest=Join-Path (Split-Path -Parent $PSScriptRoot) 'assets\frontier'
$beasts=Join-Path $dest 'beasts'
New-Item -ItemType Directory -Path $dest,$beasts -Force | Out-Null
$refs=@([System.Drawing.Bitmap].Assembly.Location,[System.Drawing.Rectangle].Assembly.Location,[System.Object].Assembly.Location,(Join-Path (Split-Path ([System.Drawing.Bitmap].Assembly.Location)) "System.Private.Windows.GdiPlus.dll"),(Join-Path (Split-Path ([System.Drawing.Bitmap].Assembly.Location)) "System.Private.Windows.Core.dll"))
Add-Type -ReferencedAssemblies $refs -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
public static class FrontierAtlasSlicer {
 public static string Extract(Bitmap sheet, int x0,int y0,int x1,int y1,string output){
  using(var cell=sheet.Clone(new Rectangle(x0,y0,x1-x0,y1-y0),PixelFormat.Format32bppArgb)){
   int w=cell.Width,h=cell.Height;bool transparent=false;
   for(int x=0;x<w;x++)if(cell.GetPixel(x,0).A<32||cell.GetPixel(x,h-1).A<32){transparent=true;break;}
   if(!transparent)for(int y=0;y<h;y++)if(cell.GetPixel(0,y).A<32||cell.GetPixel(w-1,y).A<32){transparent=true;break;}
   if(!transparent){
    // Remove only connected neutral exterior, preserving colored interior and holes.
    Color edge=cell.GetPixel(0,0); bool[] seen=new bool[w*h];int[] queue=new int[w*h];int head=0,tail=0;
    Func<Color,bool> neutral=c=>Math.Abs(c.R-edge.R)+Math.Abs(c.G-edge.G)+Math.Abs(c.B-edge.B)<65||
    (c.R>185&&c.G>185&&c.B>185&&Math.Max(c.R,Math.Max(c.G,c.B))-Math.Min(c.R,Math.Min(c.G,c.B))<20);
    Action<int,int> offer=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return;int k=y*w+x;if(seen[k])return;seen[k]=true;if(neutral(cell.GetPixel(x,y)))queue[tail++]=k;};
    for(int x=0;x<w;x++){offer(x,0);offer(x,h-1);}for(int y=0;y<h;y++){offer(0,y);offer(w-1,y);}
    while(head<tail){int k=queue[head++],x=k%w,y=k/w;cell.SetPixel(x,y,Color.Transparent);offer(x+1,y);offer(x-1,y);offer(x,y+1);offer(x,y-1);}
   }
   int left=w,top=h,right=-1,bottom=-1,count=0;
   for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(cell.GetPixel(x,y).A>25){left=Math.Min(left,x);top=Math.Min(top,y);right=Math.Max(right,x);bottom=Math.Max(bottom,y);count++;}
   if(right<left||bottom<top)throw new Exception("Sprite is empty: "+output);
   bool edgeTouch=left<2||top<2||right>=w-2||bottom>=h-2;
   left=Math.Max(0,left-3);top=Math.Max(0,top-3);right=Math.Min(w-1,right+3);bottom=Math.Min(h-1,bottom+3);
   using(var crop=cell.Clone(new Rectangle(left,top,right-left+1,bottom-top+1),PixelFormat.Format32bppArgb)){crop.Save(output,ImageFormat.Png);}
   return (right-left+1)+"x"+(bottom-top+1)+" alpha="+transparent+" edge="+edgeTouch+" opacity="+(count/(double)(w*h)).ToString("F3");
  }
 }
}
"@
$ids=@('dewGrove','bambooHollow','saltDunes','moonLake','fungalVault','bronzeCourt','cloudTerrace','starSanctum')
$kinds=@('dewHare','amberBee','woodTotem','flowerStag','jadeMantis','reedSerpent','lanternSpirit','bambooOwl','sandScorpion','sunScarab','duneHawk','sandColossus','moonKoi','reedFrog','shellCrab','pearlTurtle','sporeImp','crystalBat','violetCrawler','crystalWarden','bronzeSentinel','sealMask','bronzeLion','imperialIdol','cloudRay','whiteCrane','skyKite','azureDragon','starWisp','thunderStag','astralMantis','stormDragon')
for($i=0;$i -lt 4;$i++){
 $map=Join-Path $src "fgm$i.png"
 if(Test-Path -LiteralPath $map){
  $sheet=[System.Drawing.Bitmap]::new($map)
  try{
   for($j=0;$j -lt 2;$j++){
    $x=[int][Math]::Floor($sheet.Width*$j/2);$end=[int][Math]::Floor($sheet.Width*($j+1)/2)
    $rect=[System.Drawing.Rectangle]::new($x,0,$end-$x,$sheet.Height)
    $panel=$sheet.Clone($rect,[System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    try{$file=Join-Path $dest ($ids[2*$i+$j]+'.png');$panel.Save($file,[System.Drawing.Imaging.ImageFormat]::Png);"$($ids[2*$i+$j]): $($panel.Width)x$($panel.Height)"}finally{$panel.Dispose()}
   }
  }finally{$sheet.Dispose()}
 }
 $sprite=Join-Path $src "fgs$i.png"
 if(Test-Path -LiteralPath $sprite){
  $sheet=[System.Drawing.Bitmap]::new($sprite)
  try{
   for($j=0;$j -lt 8;$j++){
    $col=$j%4;$row=[int][Math]::Floor($j/4);$x0=[int][Math]::Floor($sheet.Width*$col/4);$x1=[int][Math]::Floor($sheet.Width*($col+1)/4)
    $y0=[int][Math]::Floor($sheet.Height*$row/2);$y1=[int][Math]::Floor($sheet.Height*($row+1)/2)
    $kind=$kinds[$i*8+$j];$file=Join-Path $beasts ($kind+'.png')
    "$kind : "+[FrontierAtlasSlicer]::Extract($sheet,$x0,$y0,$x1,$y1,$file)
   }
  }finally{$sheet.Dispose()}
 }
}


