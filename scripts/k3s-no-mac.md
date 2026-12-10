# k3s no Mac, passo a passo

O k3s só roda em Linux. No Mac, o caminho é uma VM Ubuntu criada com o Multipass. O Docker Desktop fica só com o trabalho de gerar as imagens. Tudo o que o script faz está em `scripts/k3s-no-mac.sh` (no Mac) e em `scripts/vm/` (dentro da VM).

Pensado para um Mac com 16 GB de memória. A VM usa 4 CPUs e 8 GB (ajustável com `VM_CPUS` e `VM_MEMORIA`).

## 1. Antes de começar

1. Docker Desktop aberto e verde.
2. Multipass instalado: `brew install --cask multipass`. Confira com `multipass version`.
3. Um terminal na pasta `apurador-jif`.

## 2. Criar o cluster (primeira vez)

```bash
bash scripts/k3s-no-mac.sh criar
```

O script gera as três imagens, cria a VM `apurador`, instala o k3s, importa as imagens, aplica os manifestos e instala o k6. Na primeira vez leva de 10 a 20 minutos (a maior parte é o Maven dentro do `docker build`). No fim ele mostra o endereço da interface, algo como http://192.168.64.5/.

Conferir:

```bash
bash scripts/k3s-no-mac.sh pods
```

Esperado: `postgres-0`, `rabbitmq-0`, um `dispatcher`, `worker-0` a `worker-2` e um `frontend`, todos `Running` e `1/1`. Cada JVM leva cerca de 30 s para subir.

## 3. Depois de mudar o código

```bash
bash scripts/k3s-no-mac.sh atualizar
```

Gera as imagens de novo, manda para a VM e implanta do zero. **O banco é apagado**, porque as tabelas podem ter mudado. Para só apagar o banco, sem gerar imagens: `bash scripts/k3s-no-mac.sh zerar`.

## 4. Ensaiar a demonstração

```bash
BASE=http://<ip-da-vm> bash scripts/demo/criar-chaves-demo.sh
multipass exec apurador -- sudo k3s kubectl -n apurador delete pod worker-1 --grace-period=0 --force
```

A segunda linha mata um worker enquanto o painel do cluster está aberto no navegador. Os estados esperados são VIVO, SUSPEITO (3 s), MORTO (5 s) e, depois que o pod volta, VIVO de novo.

## 5. Medir

Feche o Docker Desktop e os programas pesados. Depois:

```bash
bash scripts/k3s-no-mac.sh medir
```

Roda o TC-01 (rajada de resultados), o TC-02 (200 usuários consultando) e o TF-01 (rajada com o worker-2 morto aos 25 s pelo `kubectl`). Leva uns 8 minutos. As saídas ficam em `carga/resultados/k3s/`.

O k6 roda dentro da própria VM e divide a CPU com o cluster, então as latências são linha de base.

## 6. Outros comandos

```bash
bash scripts/k3s-no-mac.sh ip       # endereço da interface
bash scripts/k3s-no-mac.sh parar    # desliga a VM
bash scripts/k3s-no-mac.sh apagar   # apaga a VM
```

## Se algo falhar

| Sintoma | O que olhar |
|---|---|
| `docker build` falha | A mensagem do Maven ou do npm |
| Pods em `ImagePullBackOff` | A imagem `apurador/*` não foi importada: `multipass exec apurador -- sudo k3s ctr images ls -q` |
| Erro 502 na tela logo depois de subir | O Dispatcher ainda está subindo. Espere os pods ficarem `1/1` |
| Falta memória | `VM_MEMORIA=10G bash scripts/k3s-no-mac.sh criar` na primeira criação, ou feche outros programas |
