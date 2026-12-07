param(
    [string]$JdkHome = "D:\AndroidTools\jdk17",
    [string]$SdkHome = "D:\AndroidTools\sdk",
    [string]$Notes = "v1.2.0: Điều hướng Back phân cấp chuẩn Web & Android; Trung tâm Cài đặt & giao diện Sổ tay mới; Từ điển AI/Tech (255 thuật ngữ CC BY-NC-SA 4.0) trong S4Dict & Spotlight; sửa lỗi 3 Lộ trình, phòng thi PZ/HSK/TOEIC và phản hồi giám khảo IELTS Speaking AI.",
    [ValidatePattern('^[0-9a-fA-F]{64}$')]
    [string]$ExpectedCertSha256 = "88b93d0f23498327c3353b8dd7612d63a1e8bd48e58f71ed1970b73b794ca9b5",
    [switch]$SkipTests,
    [switch]$Publish
)

[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$ErrorActionPreference = "Stop"
$env:JAVA_HOME = $JdkHome
$env:ANDROID_HOME = $SdkHome

$appName = "LinguaPath"
$repoSlug = "IMizuto/LinguaPath"

Push-Location $PSScriptRoot
try {
    $root = (Get-Location).Path
    $signingFile = Join-Path $root "signing.properties"
    if (-not (Test-Path $signingFile)) {
        throw "Thiếu $signingFile. Không thể đóng gói bản Release có chữ ký cố định."
    }

    $buildGradle = Get-Content "app\build.gradle.kts" -Raw -Encoding UTF8
    $versionCode = ([regex]::Match($buildGradle, '(?m)^\s*versionCode\s*=\s*(\d+)')).Groups[1].Value
    $versionName = ([regex]::Match($buildGradle, '(?m)^\s*versionName\s*=\s*"([^"]+)"')).Groups[1].Value
    if (-not $versionCode -or -not $versionName) {
        throw "Không đọc được versionCode / versionName trong app/build.gradle.kts"
    }

    $needsSubst = $root -match '[^\x00-\x7F]'
    $mappedDrive = $null
    $inMappedLocation = $false
    try {
        if ($needsSubst) {
            $drv = @('V:','W:','X:','Y:','Z:') | Where-Object { -not (Test-Path "$_\") } | Select-Object -First 1
            if (-not $drv) { throw "Không còn ổ đĩa ảo trống để ánh xạ tạm." }
            subst $drv $root
            if ($LASTEXITCODE -ne 0) { throw "Không thể ánh xạ thư mục dự án vào ổ $drv" }
            $mappedDrive = $drv
            Push-Location "$mappedDrive\"
            $inMappedLocation = $true
        }

        if (-not $SkipTests) {
            Write-Output "=== Chạy Unit Tests ==="
            .\gradlew.bat testDebugUnitTest --max-workers=1 --console=plain --no-daemon
            if ($LASTEXITCODE -ne 0) { throw "testDebugUnitTest thất bại." }
        }

        Write-Output "=== Đóng gói Release APK ==="
        .\gradlew.bat assembleRelease --max-workers=1 --console=plain --no-daemon
        if ($LASTEXITCODE -ne 0) { throw "Build assembleRelease thất bại." }
    } finally {
        if ($inMappedLocation) { Pop-Location }
        if ($mappedDrive) { subst $mappedDrive /D }
    }

    $apkSource = "app\build\outputs\apk\release\app-release.apk"
    if (-not (Test-Path $apkSource)) { throw "Không tìm thấy $apkSource" }

    $buildTools = Join-Path $SdkHome "build-tools"
    if (-not (Test-Path -LiteralPath $buildTools -PathType Container)) {
        throw "Không tìm thấy thư mục build-tools trong $SdkHome"
    }
    $apksigner = Get-ChildItem -LiteralPath $buildTools -Directory | ForEach-Object {
        if ($_.Name -match '^(\d+\.\d+\.\d+)(?:-[a-z]+(\d+))?$') {
            $signerPath = Join-Path $_.FullName "apksigner.bat"
            if (Test-Path -LiteralPath $signerPath -PathType Leaf) {
                [pscustomobject]@{
                    Path = $signerPath
                    Version = [version]$Matches[1]
                    Stable = -not $Matches[2]
                    Preview = [int]$Matches[2]
                }
            }
        }
    } | Sort-Object Version, Stable, Preview -Descending | Select-Object -First 1 -ExpandProperty Path
    if (-not $apksigner) { throw "Không tìm thấy apksigner.bat trong $SdkHome" }

    $certOutput = & $apksigner verify --min-sdk-version 26 --print-certs $apkSource
    if ($LASTEXITCODE -ne 0) { throw "Xác thực chữ ký APK thất bại." }
    $certDigests = @($certOutput | ForEach-Object {
        if ($_ -match '^Signer #\d+ certificate SHA-256 digest:\s*([0-9a-fA-F]{64})\s*$') { $Matches[1] }
    })
    if ($certDigests.Count -ne 1 -or $certDigests[0] -ine $ExpectedCertSha256) {
        throw "Chứng thư ký APK không khớp SHA-256 dự kiến. Hãy kiểm tra keystore dùng để ký bản Release."
    }

    New-Item -ItemType Directory -Force -Path "dist" | Out-Null
    $apkFileName = "$appName.apk"
    $apkTarget = "dist\$apkFileName"
    Copy-Item $apkSource $apkTarget -Force

    $hash = (Get-FileHash $apkTarget -Algorithm SHA256).Hash.ToLowerInvariant()
    $apkUrl = "https://github.com/$repoSlug/releases/download/v$versionName/$apkFileName"

    $manifest = [ordered]@{
        versionCode = [int]$versionCode
        versionName = $versionName
        apkUrl      = $apkUrl
        sha256      = $hash
        notes       = $Notes
    } | ConvertTo-Json -Depth 3

    $versionFile = Join-Path $root "dist\version.json"
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($versionFile, $manifest, $utf8NoBom)

    Write-Output "=== ĐÃ ĐÓNG GÓI: $versionName (code $versionCode) ==="
    Write-Output "APK: $(Join-Path $root $apkTarget) ($((Get-Item $apkTarget).Length) bytes)"
    Write-Output "SHA-256: $hash"

    if ($Publish) {
        $tag = "v$versionName"
        $token = if ($env:GITHUB_TOKEN) { $env:GITHUB_TOKEN.Trim() } else { "" }
        if (-not $token) {
            $ghCmd = Get-Command gh -ErrorAction SilentlyContinue
            if ($ghCmd) {
                $ghOut = (& $ghCmd.Source auth token 2>$null | Select-Object -First 1)
                if ($LASTEXITCODE -eq 0 -and $ghOut) { $token = $ghOut.Trim() }
            }
        }
        if (-not $token) {
            $out = @("protocol=https", "host=github.com", "path=$repoSlug.git", "") | git credential fill 2>$null
            if ($LASTEXITCODE -eq 0 -and $out) {
                $passwordLine = $out | Where-Object { $_ -match '^password=' } | Select-Object -First 1
                if ($passwordLine) { $token = $passwordLine.Substring('password='.Length).Trim() }
            }
        }
        if (-not $token) { throw "Không lấy được GitHub token (hãy đăng nhập 'gh auth login', đặt GITHUB_TOKEN hoặc Git Credential Manager)." }

        $headers = @{
            Authorization          = "Bearer $token"
            Accept                 = "application/vnd.github+json"
            "User-Agent"           = "LinguaPath-Android-Updater"
            "X-GitHub-Api-Version" = "2022-11-28"
        }

        $releasesUrl = "https://api.github.com/repos/$repoSlug/releases"
        $encodedTag = [uri]::EscapeDataString($tag)
        try {
            $rel = Invoke-RestMethod -Method Get -Uri "$releasesUrl/tags/$encodedTag" -Headers $headers
        } catch {
            $response = $_.Exception.Response
            if ($null -eq $response -or [int]$response.StatusCode -ne 404) { throw }
            $rel = Invoke-RestMethod -Method Get -Uri "${releasesUrl}?per_page=30" -Headers $headers |
                ForEach-Object { $_ } |
                Where-Object { $_.draft -and $_.tag_name -ceq $tag } |
                Select-Object -First 1
        }

        $releaseBody = @{
            tag_name   = $tag
            name       = "$appName $versionName"
            body       = "$Notes`n`n- Mã phiên bản: $versionCode`n- SHA-256: ``$hash``"
            draft      = $true
            prerelease = $false
        }
        $jsonType = "application/json; charset=utf-8"
        if (-not $rel) {
            $bodyBytes = $utf8NoBom.GetBytes(($releaseBody | ConvertTo-Json -Compress))
            $rel = Invoke-RestMethod -Method Post -Uri $releasesUrl -Headers $headers -ContentType $jsonType -Body $bodyBytes
        }

        $releaseUrl = "$releasesUrl/$($rel.id)"
        $uploadBase = ($rel.upload_url -replace '\{\?name,label\}$', '')
        $uploadId = [guid]::NewGuid().ToString("N")
        $assets = @(
            @{ Name = $apkFileName; Path = (Join-Path $root $apkTarget); Type = "application/vnd.android.package-archive"; Hash = $hash }
            @{ Name = "version.json"; Path = $versionFile; Type = "application/json"; Hash = (Get-FileHash -LiteralPath $versionFile -Algorithm SHA256).Hash }
        )

        function Rename-ReleaseAsset($assetId, [string]$name) {
            $nameBody = $utf8NoBom.GetBytes((@{ name = $name } | ConvertTo-Json -Compress))
            Invoke-RestMethod -Method Patch -Uri "$releasesUrl/assets/$assetId" -Headers $headers -ContentType $jsonType -Body $nameBody | Out-Null
        }

        try {
            foreach ($asset in $assets) {
                $asset.Old = $rel.assets | Where-Object { $_.name -ceq $asset.Name } | Select-Object -First 1
                if ($asset.Old.state -eq 'uploaded' -and $asset.Old.digest -eq "sha256:$($asset.Hash)") { continue }
                $asset.StageName = "$uploadId-$($asset.Name)"
                $asset.BackupName = "$uploadId-backup-$($asset.Name)"
                $encodedName = [uri]::EscapeDataString($asset.StageName)
                $asset.Staged = Invoke-RestMethod -Method Post -Uri "${uploadBase}?name=$encodedName" -Headers $headers -ContentType $asset.Type -InFile $asset.Path -TimeoutSec 300
                if ($asset.Staged.state -ne 'uploaded' -or
                    ($asset.Staged.digest -and $asset.Staged.digest -ne "sha256:$($asset.Hash)")) {
                    throw "GitHub không xác nhận tài sản $($asset.Name) đã tải lên đầy đủ."
                }
            }

            foreach ($asset in $assets) {
                if (-not $asset.Staged) { continue }
                if ($asset.Old) { Rename-ReleaseAsset $asset.Old.id $asset.BackupName }
                Rename-ReleaseAsset $asset.Staged.id $asset.Name
            }
        } catch {
            $assetFailure = $_
            try {
                $remoteAssets = (Invoke-RestMethod -Method Get -Uri $releaseUrl -Headers $headers).assets
                foreach ($asset in $assets) {
                    if (-not $asset.StageName) { continue }
                    $newAsset = $remoteAssets | Where-Object {
                        ($asset.Staged -and $_.id -eq $asset.Staged.id) -or $_.name -ceq $asset.StageName
                    } | Select-Object -First 1
                    $backup = $remoteAssets | Where-Object { $_.name -ceq $asset.BackupName } | Select-Object -First 1
                    if ($newAsset) {
                        Invoke-RestMethod -Method Delete -Uri "$releasesUrl/assets/$($newAsset.id)" -Headers $headers | Out-Null
                    }
                    if ($backup) { Rename-ReleaseAsset $backup.id $asset.Name }
                }
            } catch {
                Write-Warning "Không thể hoàn tất việc khôi phục tài sản phát hành $tag. Kiểm tra tài sản có tiền tố $uploadId."
            }
            throw $assetFailure
        }

        $releaseBody.draft = $false
        $bodyBytes = $utf8NoBom.GetBytes(($releaseBody | ConvertTo-Json -Compress))
        $rel = Invoke-RestMethod -Method Patch -Uri $releaseUrl -Headers $headers -ContentType $jsonType -Body $bodyBytes
        foreach ($asset in $assets) {
            if ($asset.Staged -and $asset.Old) {
                Invoke-RestMethod -Method Delete -Uri "$releasesUrl/assets/$($asset.Old.id)" -Headers $headers | Out-Null
            }
        }
        Write-Output "=== ĐÃ PHÁT HÀNH: $($rel.html_url) ==="
    }
} finally {
    Pop-Location
}
