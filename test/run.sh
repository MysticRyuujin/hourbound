#!/bin/sh
# usage: test/run.sh <screenshot dir> [party]
cd "$(dirname "$0")/.." && node tools/build.mjs && PW=${PW:?directory with node_modules/playwright-core} timeout 590 node test/play.mjs "$1" "$2"
