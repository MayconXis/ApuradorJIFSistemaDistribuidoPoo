#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
export KUBECONFIG=$HOME/.kube/config

echo "== 1. k3s (já vem com o Traefik, que faz o papel de Ingress) =="
if ! command -v k3s >/dev/null 2>&1; then
    curl -sfL https://get.k3s.io | sh -
fi
mkdir -p "$HOME/.kube"
sudo cp /etc/rancher/k3s/k3s.yaml "$KUBECONFIG"
sudo chown "$USER" "$KUBECONFIG"
grep -q 'kube/config' "$HOME/.bashrc" || echo 'export KUBECONFIG=$HOME/.kube/config' >> "$HOME/.bashrc"
for _ in $(seq 1 60); do
    if kubectl get nodes 2>/dev/null | grep -qw Ready; then break; fi
    sleep 3
done
kubectl get nodes | grep -qw Ready || { echo "ERRO: o nó do k3s não ficou Ready em 3 minutos."; exit 1; }
kubectl get nodes -o wide

echo "== 2. Imagens (o k3s usa o containerd, não o Docker) =="
if [ -f "$HOME/imagens.tar" ]; then
    sudo k3s ctr images import "$HOME/imagens.tar"
fi
IMAGENS=$(sudo k3s ctr images ls -q | grep -c 'apurador/' || true)
if [ "$IMAGENS" -lt 3 ]; then
    echo "ERRO: esperava 3 imagens apurador/* no containerd e achei $IMAGENS."
    sudo k3s ctr images ls -q | grep apurador || true
    exit 1
fi

echo "== 3. Sistema =="
IMAGENS_JA_NO_K3S=1 bash k8s/implantar.sh

echo "== 4. k6 =="
if ! command -v k6 >/dev/null 2>&1; then
    K6_VERSAO=${K6_VERSAO:-v1.3.0}
    ARQ=$(dpkg --print-architecture)
    curl -fsSL -o /tmp/k6.tgz "https://github.com/grafana/k6/releases/download/${K6_VERSAO}/k6-${K6_VERSAO}-linux-${ARQ}.tar.gz"
    tar xzf /tmp/k6.tgz -C /tmp
    sudo install "/tmp/k6-${K6_VERSAO}-linux-${ARQ}/k6" /usr/local/bin/k6
fi
k6 version

echo "== 5. Pronto =="
kubectl -n apurador get pods -o wide
