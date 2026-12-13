# Text to WAV with the Windows voices already on the PC (System.Speech, nothing to install).
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File make-voice.ps1 -Out line.wav -Text "Hello." [-Voice "Microsoft George"] [-Rate 1]
# Rate is -10 (slow) to 10 (fast). List the voices with: (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices() | % { $_.VoiceInfo.Name }
param([Parameter(Mandatory)][string]$Out, [Parameter(Mandatory)][string]$Text, [string]$Voice = "Microsoft George", [int]$Rate = 0)
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoice($Voice)
$s.Rate = $Rate
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(44100, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$s.SetOutputToWaveFile($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Out), $fmt)
$s.Speak($Text)
$s.Dispose()
