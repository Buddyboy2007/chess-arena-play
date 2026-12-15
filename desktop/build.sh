#!/bin/sh
# Builds the Linux AppImage and Windows portable exe into desktop/dist.
set -e
cd "$(dirname "$0")"
rm -rf site && mkdir site
(cd .. && tar cf - --exclude=./desktop --exclude=./.git --exclude=./scripts .) | (cd site && tar xf -)
[ -f icon.png ] || cp site/assets/crown.png icon.png
npm install --no-audit --no-fund
npx electron-builder --linux --win --x64
