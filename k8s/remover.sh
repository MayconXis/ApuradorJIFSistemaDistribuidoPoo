#!/bin/bash
set -euo pipefail
kubectl delete namespace apurador --wait=true --ignore-not-found
