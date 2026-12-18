<#
.SYNOPSIS
  Official Azure Cognitive Services Speech API exporter for all 126 Vietnamese Story Cinema lines
  using authentic Northern Male neural voice `vi-VN-NamMinhNeural` (24kHz 48kbps mono MP3, ~5 MB total).
.DESCRIPTION
  Set your free-tier Azure Speech resource credentials (500,000 free chars/month):
    $env:AZURE_SPEECH_KEY = "<your-key>"
    $env:AZURE_SPEECH_REGION = "southeastasia"
    .\tools\export-azure-namminh.ps1
  Generated files are saved in `audio/story/m01_intro_0.mp3` .. `m18_epilogue_2.mp3` and automatically
  played by `src/story/storyAudio.js` (Tier 0) on GitHub Pages across ALL browsers (Chrome, Safari, Edge, Mobile)!
#>
param(
  [string]$Key = $env:AZURE_SPEECH_KEY,
  [string]$Region = $(if ($env:AZURE_SPEECH_REGION) { $env:AZURE_SPEECH_REGION } else { "southeastasia" })
)

$ProgressPreference = 'SilentlyContinue'
if (-not $Key) {
  Write-Host "Thieu AZURE_SPEECH_KEY! Hay lay key mien phi (500.000 ky tu/thang) tai Azure Speech Service:" -ForegroundColor Yellow
  Write-Host '  $env:AZURE_SPEECH_KEY = "YOUR_KEY"' -ForegroundColor Cyan
  Write-Host '  $env:AZURE_SPEECH_REGION = "southeastasia"' -ForegroundColor Cyan
  Write-Host '  .\tools\export-azure-namminh.ps1' -ForegroundColor Cyan
  exit 1
}

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'audio\story'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }

$src = [System.IO.File]::ReadAllText((Join-Path $root 'src\story\storyScripts18.js'))
$rawTexts = [regex]::Matches($src, 'text:\s*"((?:\\.|[^"\\])*)"')
if ($rawTexts.Count -ne 126) {
  Write-Error "Expected 126 story scenes, found $($rawTexts.Count)"
  exit 1
}

$endpoint = "https://$Region.tts.speech.microsoft.com/cognitiveservices/v1"
$cursor = 0
$ok = 0

for ($s = 1; $s -le 18; $s++) {
  $sPad = $s.ToString('00')
  $acts = @(
    @{ Name = 'intro'; Count = 4 },
    @{ Name = 'epilogue'; Count = 3 }
  )
  foreach ($act in $acts) {
    for ($i = 0; $i -lt $act.Count; $i++) {
      $txt = [System.Text.RegularExpressions.Regex]::Unescape($rawTexts[$cursor].Groups[1].Value)
      $cursor++
      $file = "m${sPad}_$($act.Name)_${i}.mp3"
      $dest = Join-Path $outDir $file
      if ((Test-Path $dest) -and ((Get-Item $dest).Length -gt 1500)) {
        $ok++
        continue
      }
      $safeXml = [System.Security.SecurityElement]::Escape($txt)
      $ssml = "<speak version='1.0' xml:lang='vi-VN'><voice xml:lang='vi-VN' xml:gender='Male' name='vi-VN-NamMinhNeural'><prosody rate='+2%' pitch='-3Hz'>$safeXml</prosody></voice></speak>"
      $headers = @{
        "Ocp-Apim-Subscription-Key" = $Key
        "Content-Type"              = "application/ssml+xml"
        "X-Microsoft-OutputFormat"  = "audio-24khz-48kbitrate-mono-mp3"
        "User-Agent"                = "SuVietRoiDayExporter"
      }
      $bytes = [System.Text.Encoding]::UTF8.GetBytes($ssml)
      try {
        Invoke-WebRequest -Uri $endpoint -Method Post -Headers $headers -Body $bytes -OutFile $dest -UseBasicParsing -TimeoutSec 20
        $ok++
        Write-Host "[$ok/126] Da xuat $file"
      } catch {
        Write-Warning "Loi khi xuat $file : $($_.Exception.Message)"
      }
    }
  }
}

$totalMB = [math]::Round(((Get-ChildItem $outDir -Filter '*.mp3' | Measure-Object Length -Sum).Sum / 1MB), 2)
Write-Host "Hoan tat! $ok/126 file MP3 giong Nam Minh ($totalMB MB) san sang cho GitHub Pages!" -ForegroundColor Green
