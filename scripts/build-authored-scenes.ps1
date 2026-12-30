param([string]$ProjectRoot=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies @([Drawing.Bitmap].Assembly.Location,[Drawing.Color].Assembly.Location) -TypeDefinition @"
using System;
using System.Drawing;
public static class SceneCut {
 static double[] Shape(string s) {
  if(s=="pine")return new double[]{.48,0,.62,.19,.55,.19,.80,.43,.71,.43,.91,.65,.83,.65,.99,.84,.82,.94,.54,1,.25,.94,.01,.84,.13,.66,.09,.66,.30,.43,.23,.43,.43,.19,.37,.19};
  if(s=="willow")return new double[]{.49,0,.72,.05,.90,.24,.98,.49,.91,.82,.80,.97,.71,.82,.64,1,.51,.78,.43,.88,.31,1,.22,.83,.12,.95,.03,.68,.04,.38,.19,.13};
  if(s=="crystal")return new double[]{.5,.01,.82,.06,.99,.23,.99,.85,.70,.98,.25,.98,.02,.80,.02,.25,.19,.07};
  return new double[]{.46,.01,.67,.04,.78,.14,.91,.23,.98,.43,.93,.58,.98,.72,.80,.89,.65,.96,.48,.99,.32,.92,.14,.86,.04,.72,.06,.55,.01,.42,.12,.24,.27,.12};
 }
 static double Edge(double x,double y,double[] p,int w,int h,out bool inside) {
  inside=false;double d=1e9;
  for(int i=0,j=p.Length-2;i<p.Length;j=i,i+=2){
   double ax=p[j]*w,ay=p[j+1]*h,bx=p[i]*w,by=p[i+1]*h;
   if((ay>y)!=(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
   double dx=bx-ax,dy=by-ay,k=Math.Max(0,Math.Min(1,((x-ax)*dx+(y-ay)*dy)/Math.Max(.0001,dx*dx+dy*dy)));
   d=Math.Min(d,Math.Sqrt(Math.Pow(x-ax-dx*k,2)+Math.Pow(y-ay-dy*k,2)));
  }return d;
 }
 static int Clamp(int n,int a,int b){return Math.Max(a,Math.Min(b,n));}
 static int Byte(double n){return Clamp((int)Math.Round(n),0,255);}
 static int Alpha(Color c,string id,string kind,bool inside,double edge){
  if(!inside)return 0;
  double a=Math.Min(1,edge/1.2);
  if(kind!="tree"){
   int mx=Math.Max(c.R,Math.Max(c.G,c.B)),mn=Math.Min(c.R,Math.Min(c.G,c.B));
   if(mx<100||mx-mn<20)return 0;
   a*=Math.Min(1,(mx-95)/50.0)*Math.Min(1,(mx-mn-18)/40.0);
  }else if(id=="village"||id=="spiritCity"){
   // Preserve only the pink canopy colour; grass/stone between branches stays still.
   if(c.R<c.G*1.05||c.B<c.G*.87||c.R<75)return 0;
   a*=Math.Min(1,(c.R-c.G)/20.0);
  }else if(id=="pine"){
   if(c.G<c.R*1.015||c.B<c.R*.78)return 0;
   a*=Math.Min(1,(c.G-c.R)/14.0);
  }
  return Byte(a*255);
 }
 public static Bitmap[] Cut(Bitmap src, Bitmap backing, int band, int x0,int y0,int w,int h,string id,string kind,string shape,int seed){
  Bitmap sprite=new Bitmap(w,h,System.Drawing.Imaging.PixelFormat.Format32bppArgb), repair=new Bitmap(w,h,System.Drawing.Imaging.PixelFormat.Format32bppArgb);
  double[] points=Shape(shape);int[,] mask=new int[w,h];long sr=0,sg=0,sb=0,count=0;
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   bool inside;double d=Edge(x+.5,y+.5,points,w,h,out inside);Color c=src.GetPixel(x0+x,y0+y);int a=Alpha(c,id,kind,inside,d);mask[x,y]=a;
   if(a>0)sprite.SetPixel(x,y,Color.FromArgb(a,c.R,c.G,c.B));
   else if(!inside&&d<5){sr+=c.R;sg+=c.G;sb+=c.B;count++;}
  }
  if(count==0)count=1;
  double br=sr/(double)count,bg=sg/(double)count,bb=sb/(double)count;
  // For trees: make an opaque repair beneath the exact foreground alpha.
  // ImageGen provided neutral clean ground for the three initial maps; other maps use local edge texture.
  // Glow-only objects keep their original static substrate; their extracted pixels form a separate light layer.
  if(kind=="tree"){
   int bh=backing==null?0:backing.Height/3;
   double tr=0,tg=0,tb=0,tn=0;
   if(band>=0&&backing!=null){for(int yy=band*bh+20;yy<(band+1)*bh-20;yy+=12)for(int xx=20;xx<backing.Width-20;xx+=12){Color c=backing.GetPixel(xx,yy);tr+=c.R;tg+=c.G;tb+=c.B;tn++;}tr/=tn;tg/=tn;tb/=tn;}
   for(int y=0;y<h;y++)for(int x=0;x<w;x++){
    int a=mask[x,y];if(a==0)continue;double r=br,g=bg,b=bb;
    if(band>=0&&backing!=null){
     int xx=(x*3+seed*73+29)%(backing.Width-2)+1,yy=band*bh+(y*3+seed*41+21)%(bh-3)+1;Color c=backing.GetPixel(xx,yy);
     r+=.72*(c.R-tr);g+=.72*(c.G-tg);b+=.72*(c.B-tb);
    }else{
     // Source-local texture sampled just beyond the crop. The tint correction prevents hard seams.
     int xx=Clamp(x0+x+(seed%2==0?w+4:-w-4),0,src.Width-1),yy=Clamp(y0+y+h/2,0,src.Height-1);Color c=src.GetPixel(xx,yy);
     r=.82*r+.18*c.R;g=.82*g+.18*c.G;b=.82*b+.18*c.B;
    }
    repair.SetPixel(x,y,Color.FromArgb(a,Byte(r),Byte(g),Byte(b)));
   }
  }
  return new Bitmap[]{sprite,repair};
 }
}
"@
$src=Join-Path $ProjectRoot 'scripts/authored-scene-cuts.json'
$entries=Get-Content -Raw -Encoding utf8 $src | ConvertFrom-Json
$assetDir=Join-Path $ProjectRoot 'assets/maps/authored-motion';$spriteDir=Join-Path $ProjectRoot 'assets/props/authored-motion'
New-Item -Force -ItemType Directory $assetDir,$spriteDir | Out-Null
$backingFile=Join-Path $ProjectRoot '.studio-data/map-repaint-source/canopy-backing-original.png'
$backing=[Drawing.Bitmap]::new($backingFile)
$manifest=[ordered]@{}
try{foreach($entry in $entries){
 $im=[Drawing.Bitmap]::new((Join-Path $ProjectRoot $entry.asset))
 $sx=$im.Width/[double]$entry.ref[0];$sy=$im.Height/[double]$entry.ref[1]
 $rows=@();$colors=@();$yAtlas=0;$maxW=0;$i=0
 try{foreach($c in $entry.cuts){
  $x=[int][Math]::Round($c[0]*$sx);$y=[int][Math]::Round($c[1]*$sy);$w=[Math]::Min($im.Width-$x,[int][Math]::Round($c[2]*$sx));$h=[Math]::Min($im.Height-$y,[int][Math]::Round($c[3]*$sy))
  if($w -lt 4 -or $h -lt 4){throw "Invalid crop $($entry.id)"}
  $kind=$c[5];$shape=$c[6];$band=if($null -eq $entry.band){-1}else{[int]$entry.band};$pair=[SceneCut]::Cut($im,$backing,$band,$x,$y,$w,$h,$entry.id,$kind,$shape,$i+1)
  $i++;$fname="$($entry.id)-$kind-$i.png";$pair[0].Save((Join-Path $spriteDir $fname),[Drawing.Imaging.ImageFormat]::Png)
  $rows+=@([ordered]@{x=$x;y=$y;w=$w;h=$h;foot=[int][Math]::Round($c[4]*$sy);kind=$kind;atlasY=$yAtlas;sprite="assets/props/authored-motion/$fname"})
  $colors+=,($pair);$yAtlas+=$h+2;$maxW=[Math]::Max($maxW,$w)
 }
 $atlas=[Drawing.Bitmap]::new($maxW*2+2,$yAtlas,[Drawing.Imaging.PixelFormat]::Format32bppArgb);$g=[Drawing.Graphics]::FromImage($atlas);$g.CompositingMode=[Drawing.Drawing2D.CompositingMode]::SourceCopy
 for($j=0;$j -lt $rows.Count;$j++){$r=$rows[$j];$g.DrawImageUnscaled($colors[$j][0],0,$r.atlasY);$g.DrawImageUnscaled($colors[$j][1],$maxW+2,$r.atlasY);$colors[$j][0].Dispose();$colors[$j][1].Dispose()}
 $g.Dispose();$atlas.Save((Join-Path $assetDir "$($entry.id).png"),[Drawing.Imaging.ImageFormat]::Png);$atlas.Dispose()
 $manifest[$entry.id]=[ordered]@{source=$entry.asset;width=$im.Width;height=$im.Height;mode=$entry.mode;atlas="assets/maps/authored-motion/$($entry.id).png";repairX=$maxW+2;cuts=$rows}
 Write-Host "$($entry.id) : $($rows.Count) extracted"
 }finally{$im.Dispose()}
}}finally{$backing.Dispose()}
$json=$manifest | ConvertTo-Json -Depth 12 -Compress
[IO.File]::WriteAllText((Join-Path $ProjectRoot 'src/authoredSceneManifest.js'),"// Generated from original-map cut regions. Do not hand-edit.`nexport const AUTHORED_SCENES=Object.freeze($json);`n",[Text.UTF8Encoding]::new($false))
