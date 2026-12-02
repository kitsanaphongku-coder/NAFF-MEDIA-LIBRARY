$ErrorActionPreference = "Stop"

function ConvertFrom-SecureInput {
  param([System.Security.SecureString]$Value)

  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
  try {
    [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  }
  finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
  }
}

$projectUrl = (Read-Host "Supabase Project URL (https://...supabase.co)").Trim().TrimEnd("/")
if ($projectUrl -notmatch "^https://[^/]+$") {
  throw "Enter the Supabase project base URL only, without /rest/v1."
}

$userId = (Read-Host "Auth user UUID").Trim()
$parsedUserId = [Guid]::Empty
if (-not [Guid]::TryParse($userId, [ref]$parsedUserId)) {
  throw "The Auth user UUID is not valid."
}

$serviceKeySecure = Read-Host "Current SUPABASE_SERVICE_ROLE_KEY (input hidden)" -AsSecureString
$passwordSecure = Read-Host "New password (input hidden)" -AsSecureString
$confirmSecure = Read-Host "Confirm new password (input hidden)" -AsSecureString

$serviceKey = ConvertFrom-SecureInput $serviceKeySecure
$password = ConvertFrom-SecureInput $passwordSecure
$confirmation = ConvertFrom-SecureInput $confirmSecure

try {
  if ([string]::IsNullOrWhiteSpace($serviceKey)) {
    throw "The service-role key cannot be empty."
  }
  if ($password.Length -lt 6) {
    throw "The new password must be at least 6 characters."
  }
  if ($password -cne $confirmation) {
    throw "The new password entries do not match."
  }

  $headers = @{
    apikey = $serviceKey
    Authorization = "Bearer $serviceKey"
  }
  $body = @{ password = $password } | ConvertTo-Json -Compress
  $uri = "$projectUrl/auth/v1/admin/users/$parsedUserId"

  try {
    Invoke-RestMethod -Method Put -Uri $uri -Headers $headers -ContentType "application/json" -Body $body | Out-Null
  }
  catch {
    throw "Supabase could not update the password. Check the project URL, user UUID, and service-role key. Details: $($_.Exception.Message)"
  }

  Write-Host "Password updated successfully. Sign in with the new password."
}
finally {
  $serviceKey = $null
  $password = $null
  $confirmation = $null
  $body = $null
  $headers = $null
  $serviceKeySecure.Dispose()
  $passwordSecure.Dispose()
  $confirmSecure.Dispose()
}
