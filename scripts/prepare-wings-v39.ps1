param([string]$ProjectRoot=(Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$asset=Join-Path $ProjectRoot 'assets\wings-v39'
$ids=@('feather','frost','thunder','flame','void','celestial','huyetsat','moon','starlight','chaos')
$tile=64; $cols=5; $rows=2
New-Item -ItemType Directory -Force -Path (Join-Path $asset 'icons') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $asset 'effects') | Out-Null

# Asset preparation (not a redraw): point sample each equal source cell to a
# logical 64px cell, add safe transparent padding, remove fractional alpha.
function Import-Atlas([string]$sourceName,[string]$outputName,[int]$inner,[int]$alphaThreshold,[string]$sliceDirectory='') {
    $sourcePath=Join-Path $asset $sourceName
    if(!(Test-Path -LiteralPath $sourcePath)){throw "Missing original atlas: $sourceName"}
    $source=[Drawing.Bitmap]::new($sourcePath)
    $dest=[Drawing.Bitmap]::new($tile*$cols,$tile*$rows,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $padX=[int][Math]::Floor(($tile-$inner)/2); $padY=[Math]::Max(0,$padX-1)
    try {
        for($i=0;$i -lt $ids.Count;$i++){
            $col=$i%$cols; $row=[int][Math]::Floor($i/$cols)
            $left=[int][Math]::Floor($source.Width*$col/$cols); $right=[int][Math]::Floor($source.Width*($col+1)/$cols)
            $top=[int][Math]::Floor($source.Height*$row/$rows); $bottom=[int][Math]::Floor($source.Height*($row+1)/$rows)
            $slice=[Drawing.Bitmap]::new($tile,$tile,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
            $opaque=0
            try {
                for($y=0;$y -lt $inner;$y++){
                    for($x=0;$x -lt $inner;$x++){
                        $sx=$left+[int][Math]::Floor(($x+.5)*($right-$left)/$inner)
                        $sy=$top+[int][Math]::Floor(($y+.5)*($bottom-$top)/$inner)
                        $p=$source.GetPixel($sx,$sy)
                        if($p.A -lt $alphaThreshold){continue}
                        $p=[Drawing.Color]::FromArgb(255,$p.R,$p.G,$p.B)
                        $dx=$x+$padX;$dy=$y+$padY
                        $slice.SetPixel($dx,$dy,$p);$dest.SetPixel($col*$tile+$dx,$row*$tile+$dy,$p);$opaque++
                    }
                }
                if($opaque -lt 25){throw "Empty cell: $sourceName / $($ids[$i])"}
                if($sliceDirectory){$slice.Save((Join-Path $asset "$sliceDirectory\$($ids[$i]).png"),[Drawing.Imaging.ImageFormat]::Png)}
                Write-Output "$sourceName | $($ids[$i]) | $opaque opaque pixels"
            }finally{$slice.Dispose()}
        }
        $dest.Save((Join-Path $asset $outputName),[Drawing.Imaging.ImageFormat]::Png)
    }finally{$source.Dispose();$dest.Dispose()}
}

Import-Atlas 'wing-icons-original.png' 'wing-icons-5x2.png' 60 145 'icons'
Import-Atlas 'wing-effects-original.png' 'wing-effects-5x2.png' 58 165 'effects'
# Composite preview only; runtime separately renders both layers.
$base=[Drawing.Bitmap]::new((Join-Path $asset 'wing-icons-5x2.png'))
$fx=[Drawing.Bitmap]::new((Join-Path $asset 'wing-effects-5x2.png'))
$combined=[Drawing.Bitmap]::new(320,128,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
try{
    for($y=0;$y -lt 128;$y++){for($x=0;$x -lt 320;$x++){
        $p=$base.GetPixel($x,$y);if($p.A -eq 0){$p=$fx.GetPixel($x,$y)}
        $combined.SetPixel($x,$y,$p)
    }}
    $combined.Save((Join-Path $asset 'wing-vfx-5x2.png'),[Drawing.Imaging.ImageFormat]::Png)
}finally{$base.Dispose();$fx.Dispose();$combined.Dispose()}
$rects=for($i=0;$i -lt $ids.Count;$i++){
    $col=$i%$cols; $row=[int][Math]::Floor($i/$cols)
    [ordered]@{id=$ids[$i];row=$row;column=$col;x=$col*$tile;y=$row*$tile;unityY=($rows-1-$row)*$tile;width=$tile;height=$tile}
}
$manifest=[ordered]@{columns=$cols;rows=$rows;tileWidth=$tile;tileHeight=$tile;orientation='Centered symmetrical wing pair, upright';filterMode='Point';spriteMode='Multiple';mipMaps=$false;compression='None';alphaIsTransparency=$true;rects=@($rects)}
$manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $asset 'atlas-manifest.json') -Encoding utf8

