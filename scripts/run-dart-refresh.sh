#!/bin/sh
# Collects Korean ownership and mezzanine filings again from DART, then rebuilds the files and the API tables with today's date.
# The tape builders write only with --적는다. On 2026-12-11 the flag was missing and the API kept the September tables.
D=$(date +%Y%m%d); L=docs/dart-refresh-$D.log
echo "[$(date)] start" >> $L
for f in archive/raw/dart-ownership/ownership.ndjson archive/raw/dart-issuance/mezzanine.ndjson; do [ -f "$f" ] && [ ! -f "$f.before-$D" ] && mv "$f" "$f.before-$D"; done
node scripts/collect-dart-ownership.mjs >> $L 2>&1 || { echo "FAILED ownership" >> $L; exit 1; }
node scripts/collect-dart-mezzanine.mjs >> $L 2>&1 || { echo "FAILED mezzanine" >> $L; exit 1; }
node scripts/merge-ownership-history.mjs >> $L 2>&1 || { echo "FAILED merge" >> $L; exit 1; }
for s in build-seoulmarkets-ownership-ledger build-seoulmarkets-mezzanine-book; do node scripts/$s.mjs >> $L 2>&1 || { echo "FAILED $s" >> $L; exit 1; }; done
for s in build-korea-ownership-tape build-korea-mezzanine-tape; do node scripts/$s.mjs --적는다 >> $L 2>&1 || { echo "FAILED $s" >> $L; exit 1; }; done
echo "[$(date)] DONE" >> $L
# After this: node scripts/build-seoulmarkets-full-parquet.mjs, build-seoulmarkets-mezzanine-page.mjs, build-seoulmarkets-ownership.mjs, then the dates in src/data/licence-datasets.mjs.
