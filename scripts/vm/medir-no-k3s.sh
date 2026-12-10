#!/bin/bash
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
export KUBECONFIG=${KUBECONFIG:-$HOME/.kube/config}

NO=$(kubectl get nodes -o jsonpath='{.items[0].status.addresses[?(@.type=="InternalIP")].address}')
BASE=${BASE:-http://$NO}
SAIDA=carga/resultados/k3s
mkdir -p "$SAIDA"

echo "== Ambiente =="
{
    echo "Medição em $(date '+%d/%m/%Y %H:%M')"
    kubectl version 2>/dev/null | head -2
    k6 version
    nproc | sed 's/^/CPUs da VM: /'
    free -h | awk '/Mem:/ {print "Memória da VM: " $2}'
} > "$SAIDA/ambiente.txt"
kubectl -n apurador get pods -o wide >> "$SAIDA/ambiente.txt"

echo "== TC-01: rajada de resultados sem falha =="
k6 run -e BASE="$BASE" -e CHAVES=30 -e TAXA=40 -e DURACAO=60s -e SAIDA="$SAIDA" carga/rajada-resultados.js \
    | tee "$SAIDA/tc01-saida.txt"

echo "== TC-02: 200 usuários consultando =="
k6 run -e BASE="$BASE" -e USUARIOS=200 -e SAIDA="$SAIDA" carga/consultas-simultaneas.js \
    | tee "$SAIDA/tc02-saida.txt"

echo "== TF-01: rajada com o worker-2 morto aos 25 s =="
python3 chaos/observar_cluster.py --base "$BASE" --intervalo 0.2 --duracao 240 > "$SAIDA/tf01-observador.txt" 2>&1 &
OBSERVADOR=$!
(sleep 25; kubectl -n apurador delete pod worker-2 --grace-period=0 --force) > "$SAIDA/tf01-queda.txt" 2>&1 &
k6 run -e BASE="$BASE" -e CHAVES=30 -e TAXA=40 -e DURACAO=60s -e SAIDA="$SAIDA" carga/rajada-resultados.js \
    | tee "$SAIDA/tf01-saida.txt"
kill "$OBSERVADOR" 2>/dev/null
curl -s "$BASE/api/consistencia" > "$SAIDA/consistencia-final.json"

cd carga/resultados && tar czf "$HOME/resultados-k3s.tgz" k3s
echo "Pronto. Saídas em carga/resultados/k3s/"
