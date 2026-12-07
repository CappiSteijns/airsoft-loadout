#!/bin/sh
# Put the example loadouts in the data volume when it has no loadouts.json yet.
# nginx also falls back to the built-in defaults, so the site works either way.
DATA=/usr/share/nginx/html/data
DEFAULTS=/opt/default-data
mkdir -p "$DATA/images"
if [ ! -f "$DATA/loadouts.json" ]; then
  echo "seed-data: no loadouts.json in $DATA, copying defaults"
  if cp "$DEFAULTS/loadouts.json" "$DATA/loadouts.json"; then
    chmod 666 "$DATA/loadouts.json" 2>/dev/null
    echo "seed-data: copied, $(wc -c < "$DATA/loadouts.json") bytes"
  else
    echo "seed-data: copy failed, serving built-in defaults instead"
  fi
fi
ls -la "$DATA" 2>&1 | sed 's/^/seed-data: /'
