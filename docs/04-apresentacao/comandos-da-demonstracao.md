# Comandos para rodar na apresentação

Esta página tem só o que se digita, na ordem em que acontece. O que cada um fala está nos roteiros (`roteiro-da-demonstracao.md` e as notas dos slides). Todos os comandos partem da pasta do repositório e do Mac onde a VM do k3s foi criada.

Os comandos de `multipass` e do k3s foram montados a partir dos scripts do repositório. Eles não foram executados no Mac do grupo depois da última reorganização, então rodem a página inteira uma vez no ensaio, na ordem, antes de apresentar.

## Terminais abertos durante toda a apresentação

Deixem a fonte do terminal em 18 ou mais, tema claro, e três janelas lado a lado (ou três abas, se a tela for pequena).

| Terminal | Serve para | Comando |
|---|---|---|
| 1, principal | Tudo o que a gente digita | Os blocos das seções 1 a 4 |
| 2, pods | Mostrar o k3s recriando o worker | `k get pods -w` |
| 3, anel | Marcar o instante em que o worker cai, é declarado MORTO e perde as chaves | `python3 chaos/observar_cluster.py --base $BASE --intervalo 0.2` |

Os terminais 2 e 3 precisam das duas variáveis da seção 1. Em cada aba nova, rodem o bloco da seção 1 antes.

## 1. Preparar (uma hora antes, e de novo 15 minutos antes)

Entrar na pasta e conferir a VM:

```bash
cd ~/Documents/ApuradorJifEntrega/apurador-jif
multipass list
```

A VM `apurador` tem que estar `Running`. Se estiver `Stopped`:

```bash
multipass start apurador
```

Definir o endereço do sistema e um atalho para o kubectl da VM (repetir em cada terminal novo):

```bash
export BASE=$(multipass info apurador | awk '/^IPv4/ {print "http://"$2; exit}')
alias k='multipass exec apurador -- sudo k3s kubectl -n apurador'
echo $BASE
```

Conferir que está tudo de pé (postgres-0, rabbitmq-0, dispatcher, worker-0, worker-1, worker-2 e frontend, todos `Running`; cada JVM leva uns 30 s para subir):

```bash
k get pods
```

Abrir `$BASE` no navegador (o `echo` acima mostra o endereço, algo como `http://192.168.64.5`) com três abas: Registrar, Classificação e Cluster.

Deixar o banco limpo, para a demonstração começar do zero. Isto apaga o namespace inteiro, inclusive os dados, e implanta de novo. Leva uns dois minutos e os pods precisam voltar a `Running` antes de continuar:

```bash
multipass exec apurador -- bash -c 'export KUBECONFIG=$HOME/.kube/config; cd ~/apurador-jif; bash k8s/remover.sh; IMAGENS_JA_NO_K3S=1 bash k8s/implantar.sh'
```

Opcional, para dar tempo de matar o worker no meio do processamento. O comando reinicia os workers, então faça antes de abrir o painel:

```bash
k set env statefulset/worker WORKER_ATRASO_MS=3000
```

Preparar o Maven do projeto para os testes (uma vez por terminal, usa o JDK e o Maven que o `compilar-no-mac.sh` já baixou, sem internet):

```bash
export OFF=~/Documents/ApuradorJifEntrega/_fora-da-entrega/_maven-offline
export JAVA_HOME=$(ls -d $OFF/jdk/*/Contents/Home | head -1)
alias mvnq="$OFF/apache-maven-3.9.9/bin/mvn -o -B -ntp -Dmaven.repo.local=$OFF/m2"
```

Se o Mac já tiver Maven 3.9 e JDK 21 no PATH, dá para pular essas três linhas e escrever `mvn` no lugar de `mvnq`. Rodem uma vez agora, para a primeira execução não acontecer na frente da turma:

```bash
mvnq -pl core,cluster test
```

Esperado no fim: `Tests run: 37` no core, `Tests run: 41` no cluster e `BUILD SUCCESS`.

## 2. Bloco de POO: testes e interface

Quem fala é a Maria Eduarda. Quem estiver com o teclado digita; se ela preferir só falar, o Maycon digita os comandos do terminal.

### 2.1 Testes do core (depois da lâmina 6, ou na hora de falar do empate triplo)

Todos os testes do core:

```bash
mvnq -pl core test
```

Só o teste do empate triplo da capa, que é o que a lâmina 7 explica (TU-01):

```bash
mvnq -pl core test -Dtest=FutsalEmpateTriploTest
```

O que aparece: `Tests run: 4, Failures: 0`. Os outros testes do core mostram o que a lâmina 6 diz sobre o código: `FutsalTest` e `HandebolTest` (o mesmo Classificador com listas de critérios diferentes), `VoleibolTest` (sets e pontos), `ImutabilidadeTest` (Placar e Campanha sem setters) e `NovaModalidadeTest` (uma modalidade nova entra sem mexer no Classificador).

Para abrir o código ao lado, sem terminal:

```bash
open -a "IntelliJ IDEA" core/src/main/java/br/edu/ifg/apurador/core/tabela/Classificador.java
```

Troquem `IntelliJ IDEA` pelo editor que vocês usam, ou abram o arquivo à mão antes e deixem aberto.

### 2.2 Interface (lâmina 8 do deck de POO)

Sem comando. No navegador: aba Registrar, **Carregar exemplo do empate triplo**, depois aba Classificação. O botão **Auditar esta chave** mostra de onde saiu cada posição.

## 3. Mostrar o que é o front-end

Pode ser dito na demonstração do bloco de SD, antes de mexer no cluster, em uns 40 segundos. A ideia que se quer passar: o front-end é só uma tela. Ele não calcula nada. A regra de desempate está no core, e o front-end pergunta o resultado à API pelo caminho `/api`.

No navegador, com a aba Cluster aberta:

1. Apertar F12 e abrir a aba **Rede** (Network), filtro **Fetch/XHR**.
2. Mostrar que a página chama `GET /api/cluster` a cada 2 segundos. É daí que saem os estados VIVO, SUSPEITO e MORTO.
3. Na aba Registrar, enviar um placar e mostrar o `POST /api/resultados` voltando com status 202. O 202 quer dizer que o Gateway aceitou e gravou o evento, e que o worker aplica logo depois.

No terminal, o mesmo dado que a tela desenha, sem tela:

```bash
curl -s $BASE/api/cluster | python3 -m json.tool | head -30
```

```bash
curl -s $BASE/api/chaves | python3 -m json.tool | head -30
```

No código (para quem perguntar como o front-end foi feito):

```bash
ls frontend/src/app/pages frontend/src/app/services
```

```bash
cat frontend/src/app/services/cluster.service.ts
```

```bash
cat docker/nginx.conf
```

O `nginx.conf` mostra por que a tela e a API saem do mesmo endereço: o nginx serve o Angular e repassa `/api` ao Gateway, por isso não há CORS. A rota `/interno/` fica bloqueada de propósito.

**Testes do front-end.** O projeto não tem testes automatizados da interface (não existe nenhum arquivo `.spec.ts`), então `npm test` não tem o que rodar e não deve ser aberto na apresentação. Se perguntarem, a resposta é: o front-end foi testado à mão, seguindo o roteiro da demonstração, e a lógica que importa (classificação, anel, detector de falhas) está no core e no cluster, com 78 testes. Se quiserem provar que o front-end compila, fora da apresentação:

```bash
cd frontend && npm run build && cd ..
```

## 4. Bloco de SD: demonstração com falha

Esta é a sequência de `roteiro-da-demonstracao.md`, só com os comandos. O número é o passo do roteiro.

Antes do passo 1, com o terminal 2 e o terminal 3 já rodando, abrir a aba Cluster: três workers VIVO e nenhuma chave.

Passo 4, criar mais seis chaves (aparece `criada: ...` seis vezes):

```bash
bash scripts/demo/criar-chaves-demo.sh
```

Esse script usa a variável `BASE` da seção 1. Se o terminal for novo, rodem o bloco da seção 1 antes.

Passo 5, no painel, ver qual worker ficou com mais chaves. Se o `worker-1` não for o que tem mais, troquem o nome no comando seguinte.

Passo 6, matar o worker:

```bash
k delete pod worker-1 --grace-period=0 --force
```

Passo 7, sem digitar nada: olhar o painel por uns 6 segundos. O terminal 2 mostra `worker-1` saindo e voltando, e o terminal 3 imprime a queda, a detecção e a reatribuição com o tempo de cada uma.

Passo 8, no navegador: registrar um placar numa chave que era do worker morto.

Passo 9, sem digitar nada: esperar o pod voltar (o StatefulSet recria com o mesmo nome) e ver o `worker-1` VIVO de novo, recebendo chaves.

Se o worker não chegar a aparecer como MORTO, porque o pod voltou antes dos 5 s, reduzir o StatefulSet para forçar a reatribuição e depois devolver o terceiro worker:

```bash
k scale statefulset/worker --replicas=2
```

```bash
k scale statefulset/worker --replicas=3
```

Passo 10, no navegador: aba Cluster, **Conferir agora**. O mesmo dado em texto:

```bash
curl -s $BASE/api/consistencia | python3 -m json.tool
```

Esperado: pendentes 0, aplicados mais de uma vez 0, chaves com divergência 0.

### Testes do cluster (opcional, no fim da demonstração, se sobrar tempo)

A falha que acabou de acontecer ao vivo também é um teste automático, com relógio simulado. Ele roda uma rajada de eventos, derruba um worker no meio e confere que nada se perdeu, nada se duplicou e a tabela final é igual à calculada direto pelo core (TI-01):

```bash
mvnq -pl cluster -am test -Dtest=SimulacaoDeFalhaTest -Dsurefire.failIfNoSpecifiedTests=false
```

E o teste do anel, que é a lâmina 7 do SD (nenhum worker acima do teto, TA-01):

```bash
mvnq -pl cluster -am test -Dtest=AnelDeHashLimitadoTest -Dsurefire.failIfNoSpecifiedTests=false
```

O `-am` faz o Maven compilar o core junto, porque o cluster depende dele. O `-Dsurefire.failIfNoSpecifiedTests=false` evita que o core reclame de não ter um teste com esse nome.

## 5. Depois da demonstração

Desligar o atraso artificial, se foi ligado na seção 1:

```bash
k set env statefulset/worker WORKER_ATRASO_MS=0
```

Para desligar a VM ao fim do dia, sem apagar nada:

```bash
bash scripts/k3s-no-mac.sh parar
```

## Se algo der errado na hora

| Problema | O que fazer |
|---|---|
| `multipass` não encontra a VM ou ela não responde | `multipass list`; se estiver `Stopped`, `multipass start apurador`; espere uns 30 s para os pods voltarem |
| Interface não abre em `$BASE` | `bash scripts/k3s-no-mac.sh ip` mostra o endereço; `bash scripts/k3s-no-mac.sh pods` mostra se o `frontend` está `Running` |
| O Maven reclama de internet | Conferir se o comando tem `-o` e `-Dmaven.repo.local=$OFF/m2`; se mesmo assim falhar, mostrar a saída gravada em `docs/03-relatorio/saida-dos-testes/core.txt` e `cluster.txt` |
| `criar-chaves-demo.sh` falha com "chave já existe" | O banco não estava limpo. Rodar o comando de limpeza da seção 1, ou seguir só com o que já está lá |
| Nada funciona no k3s | Plano B, no Mac, sem VM: `docker compose up -d --build`, abrir `http://localhost:4200`, `export BASE=http://localhost:4200`, matar com `docker compose kill worker-1` e devolver com `docker compose start worker-1` |
| Plano C | O vídeo do ensaio, ou as capturas em `docs/04-apresentacao/telas/` |
