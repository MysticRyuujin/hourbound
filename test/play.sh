#!/bin/sh
# Sends commands to test/serve.mjs and prints the reply. Each argument is one command. Run it in the session folder.
rm -f out.txt; printf '%s\n' "$@" > in.tmp && mv in.tmp in.txt
i=0; while [ ! -f out.txt ]; do sleep 0.05; i=$((i+1)); [ $i -gt 2200 ] && { echo "no reply"; exit 1; }; done; cat out.txt
