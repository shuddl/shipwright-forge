#!/bin/bash
# ─────────────────────────────────────────────────────────
# Shipwright License Verification
# Called by hooks on SessionStart and by gated skills.
#
# Usage:  license-check.sh [feature]
# Exit:   0=valid  1=no key  2=invalid  3=feature gated
#
# Env:
#   SHIPWRIGHT_LICENSE        — license key
#   SHIPWRIGHT_LICENSE_SERVER  — server URL (default below)
# ─────────────────────────────────────────────────────────

FEATURE="${1:-base}"
KEY="${SHIPWRIGHT_LICENSE:-}"
SERVER="${SHIPWRIGHT_LICENSE_SERVER:-https://shipwright-license.YOUR-SUBDOMAIN.workers.dev}"
CACHE="${HOME}/.shipwright-license-cache"
TTL=86400

# ── No key ───────────────────────────────────────────────
if [ -z "$KEY" ]; then
  echo '{"valid":false,"error":"No license. Set SHIPWRIGHT_LICENSE.","code":1}'
  exit 1
fi

# ── Check cache ──────────────────────────────────────────
if [ -f "$CACHE" ]; then
  AGE=$(( $(date +%s) - $(stat -c%Y "$CACHE" 2>/dev/null || stat -f%m "$CACHE" 2>/dev/null || echo 0) ))
  if [ "$AGE" -lt "$TTL" ]; then
    CACHED=$(cat "$CACHE")
    CK=$(echo "$CACHED" | grep -o '"key":"[^"]*"' | head -1 | cut -d'"' -f4)
    if [ "$CK" = "$KEY" ]; then
      # Check feature in cache
      FA=$(echo "$CACHED" | grep -o "\"$FEATURE\":[a-z]*" | head -1 | cut -d: -f2)
      if [ "$FA" = "false" ]; then
        PLAN=$(echo "$CACHED" | grep -o '"plan":"[^"]*"' | head -1 | cut -d'"' -f4)
        echo "{\"valid\":false,\"error\":\"'$FEATURE' requires Team or Enterprise ($PLAN)\",\"code\":3}"
        exit 3
      fi
      echo "$CACHED"
      exit 0
    fi
  fi
fi

# ── Verify online ────────────────────────────────────────
RESP=$(curl -sf --max-time 8 "${SERVER}/api/verify/${KEY}" 2>/dev/null)
RC=$?

# Offline grace — use stale cache if server unreachable
if [ $RC -ne 0 ]; then
  if [ -f "$CACHE" ]; then
    CK=$(cat "$CACHE" | grep -o '"key":"[^"]*"' | head -1 | cut -d'"' -f4)
    if [ "$CK" = "$KEY" ]; then
      cat "$CACHE"
      exit 0
    fi
  fi
  echo '{"valid":false,"error":"Server unreachable, no cache.","code":2}'
  exit 2
fi

# ── Parse response ───────────────────────────────────────
VALID=$(echo "$RESP" | grep -o '"valid":true' | head -1)

if [ -z "$VALID" ]; then
  ERR=$(echo "$RESP" | grep -o '"error":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "{\"valid\":false,\"error\":\"$ERR\",\"code\":2}"
  exit 2
fi

# ── Write cache ──────────────────────────────────────────
PLAN=$(echo "$RESP" | grep -o '"plan":"[^"]*"' | head -1 | cut -d'"' -f4)
# Embed key in cache for identity check
echo "{\"valid\":true,\"key\":\"$KEY\",\"plan\":\"$PLAN\",\"features\":$(echo "$RESP" | grep -o '"features":{[^}]*}' | head -1 | cut -d: -f2-)}" > "$CACHE"

# ── Feature gate ─────────────────────────────────────────
FA=$(echo "$RESP" | grep -o "\"$FEATURE\":[a-z]*" | head -1 | cut -d: -f2)
if [ "$FA" = "false" ]; then
  echo "{\"valid\":false,\"error\":\"'$FEATURE' requires Team or Enterprise ($PLAN)\",\"code\":3}"
  exit 3
fi

echo "{\"valid\":true,\"plan\":\"$PLAN\"}"
exit 0
