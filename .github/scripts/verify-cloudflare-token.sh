#!/usr/bin/env bash
# Shared, fail-closed Cloudflare token preflight for automatic and manual deploys.
set -euo pipefail

if [[ -z "${CF_API_TOKEN:-}" ]]; then
  echo "::error::GitHub Actions secret CLOUDFLARE_API_TOKEN is missing."
  exit 1
fi
if [[ -z "${CF_ACCOUNT_ID:-}" ]]; then
  echo "::error::Cloudflare account ID is missing from the deployment environment."
  exit 1
fi

normalized_token="$(printf '%s' "$CF_API_TOKEN" | tr -d '\r\n' | sed -E 's/^[[:space:]]*Bearer[[:space:]]+/ /I; s/^[[:space:]]+//; s/[[:space:]]+$//')"
normalized_token="${normalized_token# }"
if [[ "$normalized_token" == \"* && "$normalized_token" == *\" ]]; then normalized_token="${normalized_token:1:${#normalized_token}-2}"; fi
if [[ "$normalized_token" == \'* && "$normalized_token" == *\' ]]; then normalized_token="${normalized_token:1:${#normalized_token}-2}"; fi
if [[ -z "$normalized_token" ]]; then
  echo "::error::CLOUDFLARE_API_TOKEN is empty after removing whitespace/prefix formatting."
  exit 1
fi
echo "::add-mask::$normalized_token"

account_verify="$(curl --silent --show-error \
  --header "Authorization: Bearer ${normalized_token}" \
  "https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/tokens/verify")"
token_status="$(printf '%s' "$account_verify" | jq -r 'select(.success == true) | .result.status // empty')"

if [[ "$token_status" != "active" ]]; then
  user_verify="$(curl --silent --show-error \
    --header "Authorization: Bearer ${normalized_token}" \
    "https://api.cloudflare.com/client/v4/user/tokens/verify")"
  token_status="$(printf '%s' "$user_verify" | jq -r 'select(.success == true) | .result.status // empty')"
  if [[ "$token_status" != "active" ]]; then
    echo "::error::Cloudflare API token is not active. Create or renew a token, then update the GitHub Actions secret CLOUDFLARE_API_TOKEN."
    printf '%s' "$account_verify" | jq -c '{errors,messages}' || true
    printf '%s' "$user_verify" | jq -c '{errors,messages}' || true
    exit 1
  fi
fi

account_response="$(curl --silent --show-error \
  --header "Authorization: Bearer ${normalized_token}" \
  "https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}")"
account_id="$(printf '%s' "$account_response" | jq -r 'select(.success == true) | .result.id // empty')"
if [[ "$account_id" != "$CF_ACCOUNT_ID" ]]; then
  echo "::error::Cloudflare token is active but cannot access the configured production account. Create an Account API Token scoped to this account with Workers Editor for the existing Worker 'asesmen-klinis-app' (or use the 'Edit Cloudflare Workers' template), then replace GitHub Actions secret CLOUDFLARE_API_TOKEN. Never add this deployment token to Worker secrets."
  printf '%s' "$account_response" | jq -c '{errors,messages}' || true
  exit 1
fi

echo "CF_API_TOKEN_NORMALIZED=$normalized_token" >> "$GITHUB_ENV"
echo "Cloudflare API token is active and has access to the configured production account."
