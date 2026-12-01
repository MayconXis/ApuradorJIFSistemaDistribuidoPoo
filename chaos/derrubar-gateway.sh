#!/bin/bash
set -euo pipefail
BASE=${BASE:-http://localhost}
inicio=$(date +%s%3N)
kubectl -n apurador delete pod -l app=dispatcher --grace-period=0 --force
until kubectl -n apurador get pod -l app=dispatcher -o jsonpath='{range .items[*]}{.status.containerStatuses[0].ready}{"\n"}{end}' 2>/dev/null | grep -q true; do sleep 0.2; done
pronto=$(date +%s%3N)
until curl -fsS -o /dev/null "$BASE/api/cluster"; do sleep 0.2; done
fim=$(date +%s%3N)
echo "Pod novo do Gateway pronto depois de $((pronto - inicio)) ms"
echo "Gateway respondendo de novo depois de $((fim - inicio)) ms"
