#!/bin/sh
# Copy the example loadouts into the data volume when it has no loadouts.json yet
DATA=/usr/share/nginx/html/data
if [ ! -f "$DATA/loadouts.json" ]; then
  echo "seed-data: no loadouts.json found, copying defaults"
  cp -rn /opt/default-data/. "$DATA/"
fi
