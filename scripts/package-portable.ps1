$ErrorActionPreference = 'Stop'
$version = (Get-Content -Raw package.json | ConvertFrom-Json).version
$release = 'src-tauri/target/release'
$output = New-Item -ItemType Directory -Force "$release/bundle/portable"
$archive = Join-Path $output.FullName "TinyVoice_${version}_x64-portable.zip"
$temp = New-Item -ItemType Directory (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid()))
$process = $null
try {
    Copy-Item "$release/tinyvoice.exe" "$temp/TinyVoice.exe"
    Compress-Archive -Path "$temp/TinyVoice.exe", LICENSE, NOTICE -DestinationPath $archive -Force
    Expand-Archive -Path $archive -DestinationPath "$temp/unpacked"
    $root = "$temp/unpacked"
    $process = Start-Process "$root/TinyVoice.exe" -WorkingDirectory $root -PassThru
    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Milliseconds 500
        $process.Refresh()
        if ($process.HasExited) { throw 'The portable app quit before opening its window' }
        if ($process.MainWindowHandle -ne 0 -and (Test-Path "$root/data/settings.json")) { break }
    }
    if ($process.MainWindowHandle -eq 0) { throw 'No visible portable window' }
    Start-Sleep -Seconds 6
    if ($process.HasExited) { throw 'Portable app closed during startup' }
    if (!(Test-Path "$root/data/settings.json") -or !(Test-Path "$root/data/WebView2")) {
        throw 'Portable profile was not created next to the executable'
    }
    $files = @(Get-ChildItem -File "$root/data/models")
    $vad = (Get-Content -Raw engine.json | ConvertFrom-Json).packs |
        Where-Object { $_.file -eq 'silero_vad.onnx.gz' }
    if ($files.Count -ne 1 -or (Get-FileHash $files[0].FullName).Hash -ne $vad.hash) {
        throw 'The clean portable profile must contain just the voice detector'
    }
    Write-Output "Portable app opened. ZIP size $((Get-Item $archive).Length) bytes."
} finally {
    if ($process -and !$process.HasExited) {
        Stop-Process -Id $process.Id -Force
        $process.WaitForExit()
    }
    # WebView2 child processes can take a moment to release the temporary profile.
    Start-Sleep -Seconds 2
    Remove-Item -Recurse -Force $temp.FullName -ErrorAction SilentlyContinue
}
