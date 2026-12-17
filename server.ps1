param(
    [int]$Port = 8780,
    [switch]$OpenBrowser
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$CacheDir = Join-Path $Root "audio_cache"
if (-not (Test-Path $CacheDir)) {
    New-Item -ItemType Directory -Path $CacheDir -Force | Out-Null
}

try {
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12 -bor [System.Net.SecurityProtocolType]::Tls11 -bor [System.Net.SecurityProtocolType]::Tls
} catch {}

$Endpoint = New-Object System.Net.IPEndPoint ([System.Net.IPAddress]::Loopback, $Port)
$Listener = New-Object System.Net.Sockets.TcpListener $Endpoint

try {
    $Listener.Start()
} catch {
    Write-Error "Khong the mo cong $Port. Chi tiet: $_"
    exit 1
}

Write-Host "Su Viet Roi Day dang chay tai: http://localhost:$Port/"
Write-Host "Tich hop giong ke lich su Nam Mien Bac (/api/tts) + bo nho dem audio_cache."
Write-Host "Nhan Ctrl+C de dung server."
if ($OpenBrowser) {
    Start-Process "http://localhost:$Port/"
}

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".mjs"  = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".ico"  = "image/x-icon"
    ".mp3"  = "audio/mpeg"
}

function Get-Md5Hex([string]$Text) {
    $md5 = [System.Security.Cryptography.MD5]::Create()
    try {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($Text)
        $hash = $md5.ComputeHash($bytes)
        return ([System.BitConverter]::ToString($hash)).Replace("-", "").ToLowerInvariant()
    } finally {
        $md5.Dispose()
    }
}

function Get-EdgeSecMsGec {
    # Standard Windows FileTime 5-minute quantized SHA-256 token for Microsoft Edge Read-Aloud Neural TTS
    $unixNow = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $winSecs = [double]$unixNow + 11644473600.0
    $winSecs = $winSecs - ($winSecs % 300.0)
    $ticks = [long]($winSecs * 10000000.0)
    $strToHash = "{0}6A5AA1D4EAFF4E9FB37E23D68491D6F4" -f $ticks
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        $h = $sha.ComputeHash([System.Text.Encoding]::ASCII.GetBytes($strToHash))
        return ([System.BitConverter]::ToString($h)).Replace("-", "").ToUpperInvariant()
    } finally {
        $sha.Dispose()
    }
}

function Invoke-EdgeNamMinhTts([string]$Text) {
    # Synthesizes authentic Northern Vietnamese Male Neural voice (`vi-VN-NamMinhNeural`) via Edge Read-Aloud WebSocket
    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(7000)
    $ms = New-Object System.IO.MemoryStream
    try {
        $ws.Options.SetRequestHeader("Origin", "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold")
        $ws.Options.SetRequestHeader("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0")
        $connId = [Guid]::NewGuid().ToString("N")
        $secGec = Get-EdgeSecMsGec
        $uri = [Uri]("wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EAFF4E9FB37E23D68491D6F4&Sec-MS-GEC=$secGec&Sec-MS-GEC-Version=1-130.0.2849.68&ConnectionId=$connId")

        $ws.ConnectAsync($uri, $cts.Token).GetAwaiter().GetResult()

        $cfgMsg = "X-Timestamp:" + [DateTime]::UtcNow.ToString("r") + "`r`nContent-Type:application/json; charset=utf-8`r`nPath:speech.config`r`n`r`n{`"context`":{`"synthesis`":{`"audio`":{`"metadataoptions`":{`"sentenceBoundaryEnabled`":false,`"wordBoundaryEnabled`":false},`"outputFormat`":`"audio-24khz-48kbitrate-mono-mp3`"}}}}"
        $cfgBytes = [System.Text.Encoding]::UTF8.GetBytes($cfgMsg)
        $ws.SendAsync((New-Object System.ArraySegment[byte](,$cfgBytes)), [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).GetAwaiter().GetResult()

        $safeXml = [System.Security.SecurityElement]::Escape($Text)
        $reqId = [Guid]::NewGuid().ToString("N")
        $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='vi-VN'><voice name='vi-VN-NamMinhNeural'><prosody rate='-5%' pitch='-4Hz'>$safeXml</prosody></voice></speak>"
        $ssmlMsg = "X-RequestId:$reqId`r`nContent-Type:application/ssml+xml`r`nX-Timestamp:" + [DateTime]::UtcNow.ToString("r") + "`r`nPath:ssml`r`n`r`n$ssml"
        $ssmlBytes = [System.Text.Encoding]::UTF8.GetBytes($ssmlMsg)
        $ws.SendAsync((New-Object System.ArraySegment[byte](,$ssmlBytes)), [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).GetAwaiter().GetResult()

        $buf = New-Object byte[] 16384
        $seg = New-Object System.ArraySegment[byte](,$buf)
        while ($ws.State -eq [System.Net.WebSockets.WebSocketState]::Open) {
            $res = $ws.ReceiveAsync($seg, $cts.Token).GetAwaiter().GetResult()
            if ($res.MessageType -eq [System.Net.WebSockets.WebSocketMessageType]::Close) { break }
            if ($res.MessageType -eq [System.Net.WebSockets.WebSocketMessageType]::Text) {
                $txt = [System.Text.Encoding]::UTF8.GetString($buf, 0, $res.Count)
                if ($txt -like "*Path:turn.end*") { break }
            } elseif ($res.MessageType -eq [System.Net.WebSockets.WebSocketMessageType]::Binary -and $res.Count -gt 2) {
                $hdrLen = ([int]$buf[0] * 256) + [int]$buf[1]
                $audioStart = 2 + $hdrLen
                if ($audioStart -lt $res.Count) {
                    $ms.Write($buf, $audioStart, $res.Count - $audioStart)
                }
            }
        }
        $out = $ms.ToArray()
        if ($out.Length -gt 600) { return $out }
        return $null
    } catch {
        return $null
    } finally {
        try { $ws.Dispose() } catch {}
        try { $cts.Dispose() } catch {}
        try { $ms.Dispose() } catch {}
    }
}

function Invoke-GoogleViTts([string]$Text) {
    $enc = [System.Uri]::EscapeDataString($Text)
    foreach ($client in @("tw-ob", "gtx")) {
        $wc = New-Object System.Net.WebClient
        try {
            $wc.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36")
            $wc.Headers.Add("Referer", "https://translate.google.com/")
            $url = "https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=vi&client=$client&q=$enc"
            $bytes = $wc.DownloadData($url)
            if ($bytes -and $bytes.Length -gt 500) { return $bytes }
        } catch {
        } finally {
            $wc.Dispose()
        }
    }
    return $null
}

function Get-VietnameseTtsAudio([string]$Text) {
    $clean = ($Text -replace "\s+", " ").Trim()
    if ($clean.Length -gt 220) { $clean = $clean.Substring(0, 220) }
    if ([string]::IsNullOrWhiteSpace($clean)) { return $null }

    $hash = Get-Md5Hex $clean
    $nmCache = Join-Path $CacheDir ("namminh_" + $hash + ".mp3")
    if (Test-Path $nmCache -PathType Leaf) {
        return @{ Voice = "namminh"; Bytes = [System.IO.File]::ReadAllBytes($nmCache) }
    }

    # Tier 1: Authentic Northern Vietnamese Male Neural voice (`vi-VN-NamMinhNeural`)
    $nmBytes = Invoke-EdgeNamMinhTts $clean
    if ($nmBytes -and $nmBytes.Length -gt 600) {
        try { [System.IO.File]::WriteAllBytes($nmCache, $nmBytes) } catch {}
        return @{ Voice = "namminh"; Bytes = $nmBytes }
    }

    # Tier 2: Northern Vietnamese Google TTS MP3 fallback (cached!)
    $ggCache = Join-Path $CacheDir ("google_vi_" + $hash + ".mp3")
    if (Test-Path $ggCache -PathType Leaf) {
        return @{ Voice = "google-vi"; Bytes = [System.IO.File]::ReadAllBytes($ggCache) }
    }
    $ggBytes = Invoke-GoogleViTts $clean
    if ($ggBytes -and $ggBytes.Length -gt 500) {
        try { [System.IO.File]::WriteAllBytes($ggCache, $ggBytes) } catch {}
        return @{ Voice = "google-vi"; Bytes = $ggBytes }
    }

    return $null
}

try {
    while ($true) {
        $Client = $Listener.AcceptTcpClient()
        try {
            $Client.ReceiveTimeout = 3000
            $Stream = $Client.GetStream()
            $Reader = New-Object System.IO.StreamReader($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $RequestLine = $Reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($RequestLine)) {
                $Client.Close()
                continue
            }
            while ($true) {
                $Line = $Reader.ReadLine()
                if ([string]::IsNullOrEmpty($Line)) { break }
            }

            $Parts = $RequestLine.Split(" ")
            $RawUrl = if ($Parts.Length -ge 2) { $Parts[1] } else { "/" }
            $UrlSplit = $RawUrl -split "\?", 2
            $CleanPath = $UrlSplit[0]
            $QueryStr = if ($UrlSplit.Length -ge 2) { $UrlSplit[1] } else { "" }

            # Built-in Local Northern Vietnamese Male TTS Proxy (`/api/tts?q=...`)
            if ($CleanPath -eq "/api/tts") {
                $qText = ""
                foreach ($kv in ($QueryStr -split "&")) {
                    $pair = $kv -split "=", 2
                    if ($pair.Length -eq 2 -and $pair[0] -eq "q") {
                        $qText = [System.Uri]::UnescapeDataString(($pair[1] -replace "\+", " "))
                    }
                }
                $ttsRes = Get-VietnameseTtsAudio $qText
                if ($ttsRes -and $ttsRes.Bytes) {
                    $Body = $ttsRes.Bytes
                    $VoiceTag = $ttsRes.Voice
                    $Header = "HTTP/1.1 200 OK`r`nContent-Type: audio/mpeg`r`nX-TTS-Voice: $VoiceTag`r`nContent-Length: $($Body.Length)`r`nCache-Control: public, max-age=86400`r`nConnection: close`r`n`r`n"
                } else {
                    $Body = [System.Text.Encoding]::UTF8.GetBytes("TTS unavailable")
                    $Header = "HTTP/1.1 503 Service Unavailable`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
                }
                $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
                $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
                $Stream.Write($Body, 0, $Body.Length)
                $Stream.Flush()
                continue
            }

            $RelPath = [System.Uri]::UnescapeDataString($CleanPath.TrimStart("/"))
            if ([string]::IsNullOrWhiteSpace($RelPath)) { $RelPath = "index.html" }

            $SafeRel = $RelPath -replace "/", "\"
            $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $SafeRel))

            if ($FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $FullPath -PathType Leaf)) {
                $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
                $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
                $Body = [System.IO.File]::ReadAllBytes($FullPath)
                $Header = "HTTP/1.1 200 OK`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
            } else {
                $Body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $Header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
            }

            $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
            $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
            $Stream.Write($Body, 0, $Body.Length)
            $Stream.Flush()
        } catch {
            # Ignore per-connection aborts
        } finally {
            $Client.Close()
        }
    }
} finally {
    $Listener.Stop()
}
