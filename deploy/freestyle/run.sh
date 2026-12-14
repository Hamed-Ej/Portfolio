#!/usr/bin/env bash
# Run a shell snippet with dash-prefixed words intact.
#
# The freestyle CLI parses every `-x` word after `--` as one of its own options,
# so `vm exec ... -- bash -c 'journalctl -u portfolio-frontend'` cannot work.
# Passing the snippet as a single quoted argument survives:
#
#   freestyle vm exec portfolio --linux-user root -- bash /root/run.sh 'systemctl status portfolio-frontend'
#
# Usage: bash run.sh '<shell command>'
exec bash -c "$1"
