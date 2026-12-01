#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."

VM=${VM_NOME:-apurador}
TMP=_k3s
VM_HOME=/home/ubuntu

if [ "$#" -eq 0 ]; then
    echo "Diga quais etapas repetir. Exemplo:  bash scripts/k3s-repetir.sh tf02 tf02b tf03"
    echo "Etapas aceitas: tc01 tc02 tf01 tf02 tf02b tf03"
    exit 1
fi
for e in "$@"; do
    case "$e" in
        tc01|tc02|tf01|tf02|tf02b|tf03) ;;
        *) echo "Etapa desconhecida: $e. Aceitas: tc01 tc02 tf01 tf02 tf02b tf03"; exit 1 ;;
    esac
done
ETAPAS="$*"
SUFIXO=$(echo "$ETAPAS" | tr ' ' '-')
PASTA_BASE=${PASTA:-k3s-repeticao-$SUFIXO}
PASTA=$PASTA_BASE
N=2
while [ -e "carga/resultados/$PASTA" ]; do
    PASTA="$PASTA_BASE-$N"
    N=$((N + 1))
done

if ! command -v multipass >/dev/null 2>&1; then
    echo "O Multipass não foi encontrado. Este script só funciona depois do 'bash scripts/k3s-no-mac.sh criar'."
    exit 1
fi
if ! multipass info "$VM" >/dev/null 2>&1; then
    echo "A VM '$VM' não existe. Rode antes:  bash scripts/k3s-no-mac.sh criar"
    exit 1
fi
multipass start "$VM" >/dev/null 2>&1 || true

echo "== Código atualizado para a VM =="
mkdir -p "$TMP" "carga/resultados/$PASTA"
COPYFILE_DISABLE=1 tar czf "$TMP/repo.tgz" \
    --exclude=_k3s --exclude=_maven-offline --exclude=_versao-anterior \
    --exclude=node_modules --exclude=target --exclude=.git --exclude=.angular --exclude=dist \
    --exclude=docs --exclude=resultados .
multipass transfer "$TMP/repo.tgz" "$VM:$VM_HOME/repo.tgz"
multipass exec "$VM" -- bash -c 'mkdir -p "$HOME/apurador-jif" && tar xzf "$HOME/repo.tgz" -C "$HOME/apurador-jif"'

echo "== Repetindo: $ETAPAS (saídas em carga/resultados/$PASTA/) =="
multipass exec "$VM" -- env PASTA="$PASTA" ETAPAS="$ETAPAS" bash "$VM_HOME/apurador-jif/scripts/vm/medir-no-k3s.sh"

multipass transfer "$VM:$VM_HOME/resultados-$PASTA.tgz" "$TMP/resultados-$PASTA.tgz"
tar xzf "$TMP/resultados-$PASTA.tgz" -C carga/resultados
if [ -f "$TMP/anfitriao.txt" ]; then
    cp "$TMP/anfitriao.txt" "carga/resultados/$PASTA/anfitriao.txt"
fi
echo
echo "Saídas copiadas para carga/resultados/$PASTA/. Pode avisar que terminou."
