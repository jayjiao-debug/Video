#!/bin/bash
# keeps the renders safe: when memory in this container runs short, the expendable jobs (stills, bundles, type checks) are killed first
d=${MEM_CG:-$(find /sys/fs/cgroup/memory -maxdepth 4 -type d -name claude-code-bash 2>/dev/null | head -1)}   # the shell's memory cgroup
while true; do
  u=$(cat $d/memory.usage_in_bytes 2>/dev/null || echo 0)
  if [ "$u" -gt 13300000000 ]; then
    echo "$(date -u +%H:%M:%S) memory $u: killing stills, bundles and checks" >> /home/user/monroe_work/v2/watchdog.log
    pkill -9 -f "monroe_work/v2/lk"; pkill -9 -f "remotion bundle"; pkill -9 -f "tsc"; pkill -9 -f "clearance"
  fi
  sleep 1
done
