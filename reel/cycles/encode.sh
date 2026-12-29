#!/usr/bin/env bash
# Run after stage.py has rendered the three sequences into the supplied directory.
set -eu
out=public/film
mkdir -p "$out"
for shot in cable boat; do
  ffmpeg -loglevel error -y -framerate 60 -i "$1/$shot/%03d.jpg" -c:v libx264 -crf 16 -preset medium -g 30 -pix_fmt yuv420p -movflags +faststart "$out/$shot.mp4"
done
ffmpeg -loglevel error -y -i "$1/equipment/%03d.jpg" -vf 'scale=560:315' -q:v 2 -start_number 0 "$out/rack%d.jpg"
