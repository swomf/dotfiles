#!/usr/bin/env bash
notify-send -e -t 30000 \
  --app-name "osagers" \
  -i "$HOME/.config/hypr/assets/osage-notification.png" \
  "osagers" \
  2>/dev/null || true
