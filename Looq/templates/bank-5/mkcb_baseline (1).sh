#!/usr/bin/env bash
# MKCB baseline test. Run on your own machine (needs Node 18+, Chrome, python3, curl).
# Usage: ./mkcb_baseline.sh https://www.mkcbghana.com/    (then again with the preview URL)
set -u
URL="${1:?Give a URL}"; HOST=$(echo "$URL" | awk -F/ '{print $3}')
OUT="baseline_${HOST}_$(date +%Y%m%d_%H%M)"; mkdir -p "$OUT"

echo "== 1. HTTP timing, size, compression, security headers"
curl -sS -L -o "$OUT/page.html" -D "$OUT/headers.txt" --compressed \
  -w 'ttfb=%{time_starttransfer}s total=%{time_total}s bytes=%{size_download} http=%{http_version} status=%{http_code} redirects=%{num_redirects}\n' "$URL" | tee "$OUT/timing.txt"
grep -iE '^(server|via|cf-ray|content-type|content-encoding|cache-control|strict-transport-security|content-security-policy|x-frame-options|x-content-type-options|referrer-policy)' "$OUT/headers.txt"

echo "== 2. robots.txt and sitemap.xml"
curl -s -o "$OUT/robots.txt" -w 'robots.txt  HTTP %{http_code}\n' "https://$HOST/robots.txt"
curl -s -o "$OUT/sitemap.xml" -w 'sitemap.xml HTTP %{http_code}\n' "https://$HOST/sitemap.xml"

echo "== 3. Raw HTML checks (before JavaScript runs)"
python3 - "$OUT/page.html" <<'PY'
import re, sys, html
h = open(sys.argv[1], errors="ignore").read()
t = re.sub(r'(?is)<(script|style|noscript).*?</\1>', '', h)
t = html.unescape(re.sub(r'(?s)<[^>]+>', ' ', t))
imgs = re.findall(r'(?i)<img\b[^>]*>', h)
print("visible words in raw HTML:", len(t.split()))
print("H1 count:", len(re.findall(r'(?i)<h1\b', h)))
print("images:", len(imgs), "| without alt:", len([i for i in imgs if 'alt=' not in i.lower()]),
      "| lazy-loaded:", len([i for i in imgs if 'loading="lazy"' in i.lower()]))
print("script tags:", len(re.findall(r'(?i)<script\b', h)), "| JSON-LD blocks:", len(re.findall(r'application/ld\+json', h)))
print("html lang:", re.findall(r'(?i)<html[^>]*lang=["\']([^"\']+)', h))
PY

echo "== 4. Lighthouse (mobile and desktop)"
npx -y lighthouse "$URL" --quiet --chrome-flags="--headless=new" --output=json --output=html \
  --output-path="$OUT/lh-mobile" --only-categories=performance,accessibility,best-practices,seo
npx -y lighthouse "$URL" --quiet --preset=desktop --chrome-flags="--headless=new" --output=json --output=html \
  --output-path="$OUT/lh-desktop" --only-categories=performance,accessibility,best-practices,seo
python3 - "$OUT" <<'PY'
import json, sys
for n in ("lh-mobile", "lh-desktop"):
    try: d = json.load(open(f"{sys.argv[1]}/{n}.report.json"))
    except Exception: print(n, "report missing"); continue
    s = {k: round(v["score"] * 100) for k, v in d["categories"].items()}
    a = d["audits"]; g = lambda k: a[k].get("displayValue", "n/a")
    print(n, s, "| LCP", g("largest-contentful-paint"), "| CLS", g("cumulative-layout-shift"),
          "| TBT", g("total-blocking-time"), "| weight", g("total-byte-weight"))
PY

echo "== 5. Accessibility (axe)"
npx -y @axe-core/cli "$URL" --save "$OUT/axe.json" || true

echo; echo "Finished. Send me the output above, or the folder: $OUT"
