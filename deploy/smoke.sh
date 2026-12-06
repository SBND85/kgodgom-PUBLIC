#!/usr/bin/env bash
# Local check after `npx wrangler dev --port 8788`.
#   bash deploy/smoke.sh
#   bash deploy/smoke.sh http://127.0.0.1:8788
BASE="${1:-http://127.0.0.1:8788}"
ok=0; bad=0
check() {
  if [ "$2" = "$3" ]; then echo "  OK   $1 ($3)"; ok=$((ok+1)); else echo "  FAIL $1 (expected $2, got $3)"; bad=$((bad+1)); fi
}
code() { curl -s -o /dev/null -m 20 -w "%{http_code}" "$@"; }

echo "== $BASE"
check "home"            200 "$(code "$BASE/")"
check "app"             200 "$(code "$BASE/app/")"
check "app content"     200 "$(code "$BASE/app/content.js")"
check "css"             200 "$(code "$BASE/assets/css/style.css")"
check "sprite"          200 "$(code "$BASE/assets/img/px/sprite-godgom-walk.png")"
check "404 page"        404 "$(code "$BASE/no-such-page")"
check "health"          200 "$(code "$BASE/api/health")"
echo "  health body: $(curl -s -m 20 "$BASE/api/health")"
check "youtube"         200 "$(code "$BASE/api/youtube")"
yt="$(curl -s -m 20 "$BASE/api/youtube")"
check "youtube total"   1 "$(printf '%s' "$yt" | grep -c '"total":')"
check "chat bad json"   400 "$(code -X POST -H 'content-type: application/json' --data 'nope' "$BASE/api/chat")"
check "chat bad origin" 403 "$(code -X POST -H 'content-type: application/json' -H 'Origin: https://evil.example' --data '{"messages":[{"role":"user","content":"hi"}]}' "$BASE/api/chat")"
for t in lens medicine phrasecard; do
  check "$t bad origin" 403 "$(code -X POST -H "content-type: application/json" -H "Origin: https://evil.example" --data "{\"lang\":\"en\",\"note\":\"hi there\"}" "$BASE/api/$t")"
  check "$t bad lang" 400 "$(code -X POST -H "content-type: application/json" --data "{\"lang\":\"xx\",\"note\":\"hi there\"}" "$BASE/api/$t")"
done
echo "== $ok ok, $bad failed"
[ "$bad" = 0 ]
