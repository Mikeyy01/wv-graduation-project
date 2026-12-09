# Reuse the verified, local Facebook excerpts; no additional media is downloaded.
$ErrorActionPreference = 'Stop'
$mediaRoot = Join-Path $PSScriptRoot '../public/assets/video'
$jobs = @(
    @{ Slug='facebook'; Clip=1; Width=480; Height=480; Fps=20; Crf=27 },
    @{ Slug='tiktok'; Clip=2; Width=270; Height=480; Fps=20; Crf=27 },
    @{ Slug='msn'; Clip=3; Width=480; Height=270; Fps=20; Crf=27 },
    @{ Slug='spotify'; Clip=2; Width=192; Height=108; Fps=12; Crf=30 },
    @{ Slug='prime-video'; Clip=3; Width=192; Height=108; Fps=12; Crf=30 }
)
$results = foreach ($job in $jobs) {
    $inputFile = Join-Path $mediaRoot "guga-facebook-$($job.Clip).mp4"
    $outputFile = Join-Path $mediaRoot "guga-preview-$($job.Slug).mp4"
    $posterFile = Join-Path $mediaRoot "guga-preview-$($job.Slug).jpg"
    $filter = "scale=$($job.Width):$($job.Height):force_original_aspect_ratio=increase,crop=$($job.Width):$($job.Height),fps=$($job.Fps),setsar=1"
    & ffmpeg -hide_banner -loglevel error -y -i $inputFile -an -vf $filter -c:v libx264 -preset slow -threads 2 -crf $job.Crf -pix_fmt yuv420p -movflags +faststart $outputFile
    if ($LASTEXITCODE -ne 0) { throw "Encoding failed: $($job.Slug)" }
    & ffmpeg -hide_banner -loglevel error -y -ss 2 -i $outputFile -frames:v 1 -q:v 3 $posterFile
    if ($LASTEXITCODE -ne 0) { throw "Poster failed: $($job.Slug)" }
    [pscustomobject]@{
        File = [System.IO.Path]::GetFileName($outputFile)
        Source = [System.IO.Path]::GetFileName($inputFile)
        Width = $job.Width; Height = $job.Height; Fps = $job.Fps
        Bytes = (Get-Item -LiteralPath $outputFile).Length
    }
}
$results | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $PSScriptRoot '../docs/home-preview-encodes.json') -Encoding utf8
$results | Format-Table -AutoSize
