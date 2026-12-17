#!/usr/bin/env bash
set -euo pipefail
origin="https://${STAGE_HOST:?}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
printf 'user = "team:%s"\n' "${STAGE_PASSWORD:?}" > "$tmp/access"
request() {
  curl --connect-timeout 5 --max-time 12 --fail --silent --show-error --config "$tmp/access" "$@"
}
for i in {1..20}; do
  if request "$origin/api/v1/health/ready" | jq -e '.data.status=="ok"' >/dev/null; then break; fi
  sleep 4
done
request "$origin/api/v1/health/ready" | jq -e '.data.status=="ok"' >/dev/null
test "$(curl -s -o /dev/null -w '%{http_code}' "$origin/api/docs")" = 401
request "$origin/api/docs" > "$tmp/docs"
grep -q swagger-ui-bundle "$tmp/docs"
request "$origin/api/openapi.json" | jq -e '[.paths[][]] | length == 43' >/dev/null
request -c "$tmp/cookies" "$origin/api/v1/auth/csrf" | jq -e '.data.csrfToken|length>0' >/dev/null
grep -q $'\tTRUE\t.*\tpre\t' "$tmp/cookies"
echo 'Verified TLS, gateway authentication, readiness, Swagger UI, 43 operations and secure cookies.'
if [[ "${CI_EXERCISE:-}" != yes ]]; then exit 0; fi
# Use throwaway data only on the ephemeral CI stack.
test "$STAGE_HOST" = localhost
post(){
 local csrf
 csrf=$(request -b "$tmp/cookies" -c "$tmp/cookies" "$origin/api/v1/auth/csrf" | jq -er .data.csrfToken)
 request -b "$tmp/cookies" -c "$tmp/cookies" -H "Origin: $origin" -H "X-CSRF-Token: $csrf" -H "Idempotency-Key: $(cat /proc/sys/kernel/random/uuid)" -H 'Content-Type: application/json' --data "$2" "$origin/api/v1/$1"
}
post auth/register '{"email":"ci@example.com","name":"CI","password":"ci-only-temporary-2099"}' | jq -e '.data.user.id' >/dev/null
trip=$(post trips '{"title":"Test","destination":"London","startDate":"2026-01-01","endDate":"2099-12-31","currencyCode":"GBP","timezone":"UTC"}' | jq -er '.data.id')
post "trips/$trip/activities" "$(date -u -d '+30 minutes' '+{"title":"Test reminder","category":"other","scheduledDate":"%F","startLocalTime":"%H:%M"}')" | jq -e '.data.id' >/dev/null
for i in {1..20}; do
 if request -b "$tmp/cookies" "$origin/api/v1/notifications" | jq -e '.items[0].type=="activity_reminder"' >/dev/null; then
   echo 'Registration, session, trip, activity and reminder passed.'
   exit 0
 fi
 sleep 1
done
exit 1
