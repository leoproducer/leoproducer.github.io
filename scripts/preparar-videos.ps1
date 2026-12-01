# Gera os arquivos de vídeo do site a partir dos renders finais.
# Para cada vídeo: <id>.mp4 (1080x1920, player com som), <id>-previa.mp4 (prévia leve sem som, loop da grade) e <id>.jpg (capa).
# Uso: powershell -ExecutionPolicy Bypass -File scripts\preparar-videos.ps1 [-Somente id1,id2]
param([string[]]$Somente)

$ErrorActionPreference = "Stop"
$B = "C:\BACKUP 30-11\Projetos\Projeto Reels\videos 2026\11-novembro"
$saida = Join-Path $PSScriptRoot "..\videos"
New-Item -ItemType Directory -Force $saida | Out-Null

# id, arquivo de origem, segundo da capa, início da prévia (s)
$lista = @(
  @{ id = "elite-02";     src = "$B\cliente-elite-solar\video-02\out\elite-solar-02-final.mp4"; capa = 2.5; previa = 0 },
  @{ id = "mt-02";        src = "$B\neemias\video-02\out\final-video02.mp4";                   capa = 0.45; previa = 0; crf = 24; maxrate = "3500k" },
  @{ id = "energ-07";     src = "$B\neemias\video-07\out\Feedback resumido - FINAL.mp4";       capa = 2.5; previa = 0 },
  @{ id = "autoral-01";   src = (Get-Item "C:\BACKUP 30-11\Downloads\Portf*lio Gringo\videos curtos\2\08.UPLOADS\video portfolio.mp4").FullName; capa = 2.5; previa = 0 },
  @{ id = "nao-desista";  src = "$B\portfolio\video-01\out\Nao desista - tem jeito - v3.mp4";  capa = 2.5; previa = 0 },
  @{ id = "craque";       src = "$B\portfolio\video-02\out\Craque no time certo - v2.mp4";     capa = 2.5; previa = 0 },
  # hero (fora da grade)
  @{ id = "mt-04";        src = "$B\neemias\video-04\out\video04-final.mp4";                   capa = 0.6; previa = 0 },
  @{ id = "autoral-02";   src = (Get-Item "C:\BACKUP 30-11\Downloads\Portf*lio Gringo\videos curtos\1\uuploads\video curto.mp4").FullName; capa = 3; previa = 0 },
  @{ id = "autoral-03";   src = (Get-Item "C:\BACKUP 30-11\Downloads\Portf*lio Gringo\videos curtos\3\08.UPLOADS\Video 13.mp4").FullName; capa = 3.5; previa = 0 },
  # antes / depois
  @{ id = "elite-01-depois"; src = "$B\cliente-elite-solar\video-01\out\elite-solar-01-final.mp4";  capa = 2.5; previa = 0 },
  @{ id = "elite-01-antes";  src = "$B\cliente-elite-solar\video-01\public\bruto\elite-solar-bruto.mp4"; capa = 2.5; previa = 0 }
)

$escala = "scale=1080:1920:force_original_aspect_ratio=decrease:flags=lanczos,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1"

foreach ($v in $lista) {
  if ($Somente -and ($Somente -notcontains $v.id)) { continue }
  if (-not (Test-Path -LiteralPath $v.src)) { Write-Warning "Origem não encontrada: $($v.src)"; continue }
  $base = Join-Path $saida $v.id
  Write-Host "== $($v.id)"

  # Player: 1080x1920, H.264 CRF 20 (perda imperceptível), 30 fps, áudio AAC 160k, faststart para começar a tocar antes de baixar tudo
  # Vídeos longos podem usar crf/maxrate próprios para não passar de ~60 MB
  $crf = if ($v.crf) { $v.crf } else { 20 }
  $max = if ($v.maxrate) { $v.maxrate } else { "6M" }
  ffmpeg -y -v error -i $v.src -vf "$escala,fps=30" -c:v libx264 -preset slow -crf $crf -profile:v high -pix_fmt yuv420p `
    -maxrate $max -bufsize 12M -c:a aac -b:a 160k -ac 2 -movflags +faststart "$base.mp4"

  # Prévia da grade: 8 s, 540x960, sem som, leve
  ffmpeg -y -v error -ss $v.previa -t 8 -i $v.src -vf "scale=540:960:force_original_aspect_ratio=decrease:flags=lanczos,pad=540:960:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30" `
    -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -an -movflags +faststart "$base-previa.mp4"

  # Capa em alta: 1080x1920 JPG
  ffmpeg -y -v error -ss $v.capa -i $v.src -frames:v 1 -vf $escala -q:v 3 "$base.jpg"
}

Get-ChildItem $saida | Select-Object Name, @{ n = "MB"; e = { [math]::Round($_.Length / 1MB, 1) } } | Format-Table -AutoSize
