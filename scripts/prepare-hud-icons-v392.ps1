param([string]$ProjectRoot=(Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$dir=Join-Path $ProjectRoot 'assets\ui\hud-v392'
$ids=@('meditate','fly','town','auto-heal','view','sound','mute','admin')
$source=[Drawing.Bitmap]::new((Join-Path $dir 'hud-actions-original.png'))
$tile=48;$inner=46;$cols=4;$rows=2;$threshold=145
$sheet=[Drawing.Bitmap]::new($tile*$cols,$tile*$rows,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
try{
    for($i=0;$i -lt $ids.Count;$i++){
        $col=$i%$cols;$row=[int][Math]::Floor($i/$cols)
        $left=[int][Math]::Floor($source.Width*$col/$cols);$right=[int][Math]::Floor($source.Width*($col+1)/$cols)
        $top=[int][Math]::Floor($source.Height*$row/$rows);$bottom=[int][Math]::Floor($source.Height*($row+1)/$rows)
        $icon=[Drawing.Bitmap]::new($tile,$tile,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $opaque=0
        try{
            for($y=0;$y -lt $inner;$y++){for($x=0;$x -lt $inner;$x++){
                $sx=$left+[int][Math]::Floor(($x+.5)*($right-$left)/$inner)
                $sy=$top+[int][Math]::Floor(($y+.5)*($bottom-$top)/$inner)
                $p=$source.GetPixel($sx,$sy)
                if($p.A -lt $threshold){continue}
                $p=[Drawing.Color]::FromArgb(255,$p.R,$p.G,$p.B)
                $icon.SetPixel($x+1,$y+1,$p)
                $sheet.SetPixel($col*$tile+$x+1,$row*$tile+$y+1,$p)
                $opaque++
            }}
            if($opaque -lt 100){throw "Empty icon: $($ids[$i])"}
            $icon.Save((Join-Path $dir "$($ids[$i]).png"),[Drawing.Imaging.ImageFormat]::Png)
            Write-Output "$($ids[$i]): $opaque opaque pixels"
        }finally{$icon.Dispose()}
    }
    $sheet.Save((Join-Path $dir 'hud-actions-4x2.png'),[Drawing.Imaging.ImageFormat]::Png)
}finally{$source.Dispose();$sheet.Dispose()}
