<#
.SYNOPSIS
  Ship the current commit to the live site (ejbari.me on Freestyle).

.DESCRIPTION
  One command: gate locally, push, deploy on the VM, then prove the live site
  answers and is running the commit you just pushed.

  Local  --lint/typecheck/build--> push origin/main --> VM build --> https://ejbari.me

.PARAMETER SkipChecks
  Skip the local lint/typecheck/build gate (deploy only).

.PARAMETER AllowDirty
  Deploy HEAD even though the working tree has uncommitted changes.

.PARAMETER NoPush
  Require the selected commit to already be the remote branch tip.

.PARAMETER Branch
  Deploy the current commit from this branch. Default: main.

.PARAMETER Vm
  Freestyle VM slug. Default: portfolio.

.PARAMETER Url
  Base URL to verify after the deploy. Default: https://ejbari.me.

.EXAMPLE
  npm run deploy

.EXAMPLE
  ./deploy/freestyle/deploy.ps1 -SkipChecks -AllowDirty
#>
[CmdletBinding()]
param(
  [switch]$SkipChecks,
  [switch]$AllowDirty,
  [switch]$NoPush,
  [string]$Vm = 'portfolio',
  [string]$Url = 'https://ejbari.me',
  [string]$Branch = 'main'
)

$ErrorActionPreference = 'Stop'
$started = Get-Date

function Step([string]$msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Ok([string]$msg) { Write-Host "    ok  $msg" -ForegroundColor Green }
function Warn([string]$msg) { Write-Host "    !   $msg" -ForegroundColor Yellow }
function Die([string]$msg) {
  Write-Host "`n    FAILED  $msg" -ForegroundColor Red
  exit 1
}

function Invoke-Native([string]$exe, [string[]]$arguments) {
  & $exe @arguments
  if ($LASTEXITCODE -ne 0) { Die "$exe $($arguments -join ' ') exited with $LASTEXITCODE" }
}

# --- preconditions -----------------------------------------------------------

$root = (& git rev-parse --show-toplevel 2>$null)
if (-not $root) { Die 'not inside a git repository' }
Set-Location $root

if (-not (Get-Command freestyle -ErrorAction SilentlyContinue)) {
  Die 'the freestyle CLI is missing. Install it with: npm install -g freestyle@0.2.26; freestyle login'
}

$currentBranch = (& git symbolic-ref --quiet --short HEAD)
if ($currentBranch -cne $Branch) { Die "on branch '$currentBranch', expected '$Branch'. Switch branches or pass -Branch." }
$sha = (& git rev-parse --verify HEAD).Trim()
if ($LASTEXITCODE -ne 0 -or $sha -notmatch '^[a-f0-9]{40}$') { Die 'cannot resolve deployment commit' }

$dirty = @(& git status --porcelain)
if ($dirty.Count -gt 0) {
  if (-not $AllowDirty) {
    $dirty | Select-Object -First 20 | ForEach-Object { Write-Host "    $_" }
    Die "$($dirty.Count) uncommitted change(s). Commit them, or pass -AllowDirty to deploy HEAD anyway."
  }
  Warn "deploying HEAD with $($dirty.Count) uncommitted change(s) left behind"
}

Step 'Local gate'
if ($SkipChecks) {
  Warn 'skipped lint/typecheck/build (-SkipChecks)'
} else {
  Invoke-Native 'npm' @('run', 'lint')
  Ok 'lint'
  Invoke-Native 'npx' @('tsc', '--noEmit')
  Ok 'typecheck'
  $env:NEXT_PUBLIC_SITE_URL = $Url
  Invoke-Native 'npm' @('run', 'build')
  Ok 'production build'
}

# --- push --------------------------------------------------------------------

Step "Sync origin/$Branch"
if ((& git rev-parse HEAD) -cne $sha) { Die 'HEAD changed during checks. Retry the deployment.' }
& git diff --quiet $sha -- deploy/freestyle/setup.sh
if ($LASTEXITCODE -ne 0) { Die 'The VM setup script must match the commit being deployed.' }
& git fetch --quiet origin "refs/heads/$Branch"
if ($LASTEXITCODE -ne 0) { Die "cannot fetch origin/$Branch" }

$ahead = [int]((& git rev-list --count "FETCH_HEAD..$sha") -join '').Trim()
$behind = [int]((& git rev-list --count "$sha..FETCH_HEAD") -join '').Trim()

if ($behind -gt 0) {
  Die "origin/$Branch has $behind commit(s) you do not have. Pull/rebase first - the VM builds from origin/$Branch."
}

if ($ahead -gt 0) {
  if ($NoPush) { Die "$ahead local commit(s) are not pushed and -NoPush was set." }
  Invoke-Native 'git' @('push', 'origin', "${sha}:refs/heads/$Branch")
  Ok "pushed $ahead commit(s)"
} else {
  Ok 'already up to date'
}

# --- deploy ------------------------------------------------------------------

Step "Deploy $sha to $Vm"

# Transfers happen before the VM lock. Give each invocation its own script.
$remoteSetup = "/root/portfolio-setup-$([guid]::NewGuid().ToString('N')).sh"
try {
  & freestyle vm scp ./deploy/freestyle/setup.sh "${Vm}:$remoteSetup"
  if ($LASTEXITCODE -ne 0) { Die 'copying setup.sh to the VM failed' }
  & freestyle vm exec $Vm --linux-user root --timeout-ms 1800000 -- bash $remoteSetup $sha $Branch
  if ($LASTEXITCODE -ne 0) { Die 'VM deployment failed. Inspect the deployment log and systemd services.' }
} finally {
  & freestyle vm exec $Vm --linux-user root -- rm $remoteSetup
}

# --- verify ------------------------------------------------------------------

Step 'Verify the live site'
$live = (& freestyle vm exec $Vm --linux-user root -- bash /root/run.sh 'git -C /srv/portfolio rev-parse HEAD' 2>$null | Select-Object -Last 1).Trim()
if ($live -ne $sha) { Die "VM is running '$live' but local HEAD is '$sha'" }
Ok "VM running $live"

$deadline = (Get-Date).AddSeconds(90)
$paths = @('/', '/api/status', '/blog')
foreach ($path in $paths) {
  $status = 0
  while ((Get-Date) -lt $deadline) {
    try {
      $resp = Invoke-WebRequest -Uri "$Url$path" -UseBasicParsing -TimeoutSec 10
      $status = [int]$resp.StatusCode
      if ($status -eq 200) { break }
    } catch { $status = 0 }
    Start-Sleep -Seconds 3
  }
  if ($status -ne 200) { Die "$Url$path did not return 200 (last: $status)" }
  Ok "$Url$path -> 200"
}

# A page can answer 200 while the chunks it references are missing or stale (that
# is exactly how a mixed build after a Next upgrade stayed invisible: the HTML
# was fine, one chunk was not). Fetch every client chunk the pages reference.
Step 'Verify client chunks'
$assets = New-Object 'System.Collections.Generic.List[string]'
foreach ($page in @('/', '/blog')) {
  $html = (Invoke-WebRequest -Uri "$Url$page" -UseBasicParsing -TimeoutSec 15).Content
  foreach ($m in [regex]::Matches($html, '(?<p>/_next/static/[A-Za-z0-9._/-]+\.js)')) {
    $path = $m.Groups['p'].Value
    if (-not $assets.Contains($path)) { $assets.Add($path) }
  }
}
if ($assets.Count -eq 0) { Die 'no client chunks referenced by / or /blog; the build looks wrong' }
$broken = @()
foreach ($path in $assets) {
  try {
    $resp = Invoke-WebRequest -Uri "$Url$path" -UseBasicParsing -TimeoutSec 20
    $type = [string]$resp.Headers['Content-Type']
    if ([int]$resp.StatusCode -ne 200 -or $type -notmatch 'javascript' -or $resp.RawContentLength -lt 256) {
      $broken += "$path ($($resp.StatusCode), $type, $($resp.RawContentLength) bytes)"
    }
  } catch {
    $broken += "$path ($($_.Exception.Message))"
  }
}
if ($broken.Count -gt 0) {
  $broken | Select-Object -First 10 | ForEach-Object { Write-Host "    $_" }
  Die "$($broken.Count) of $($assets.Count) client chunks are not served correctly; run a clean build"
}
Ok "$($assets.Count) client chunks served"

$elapsed = [int]((Get-Date) - $started).TotalSeconds
Write-Host "`nLive: $Url  (commit $sha, ${elapsed}s)`n" -ForegroundColor Green
