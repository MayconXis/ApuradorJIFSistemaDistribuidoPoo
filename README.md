# Apurador JIF

Sistema distribuído para apurar a fase classificatória dos Jogos das Instituições Federais (JIF). Ele recebe o resultado de cada partida, calcula a classificação da chave pela regra da modalidade (futsal, voleibol ou handebol) e mostra qual critério decidiu cada posição.

Trabalho final das disciplinas de Programação Orientada a Objetos e de Sistemas Distribuídos do curso de Engenharia de Software do IFG, Câmpus Inhumas, com o professor Leandro Alexandre Freitas.

Equipe: Maycon Douglas da Silva, Felype de Moura Lino e Silva e Maria Eduarda Mendonça Fernandes.

## Como o projeto está organizado

```
core/          domínio de POO em Java puro: Modalidade e as três modalidades,
               CriterioDesempate e os cinco critérios, Chave, Partida, Campanha,
               Classificador e Posicao (15 classes)
cluster/       os dois algoritmos de SD em Java puro: AnelDeHash (hash consistente
               com carga limitada) e DetectorDeFalhas (heartbeat com tempo limite)
persistencia/  as quatro entidades JPA e os quatro repositórios
dispatcher/    Gateway e Dispatcher em Spring Boot: controllers, ChaveService,
               ResultadoService e o Coordenador, que junta o anel, o detector,
               a publicação no RabbitMQ e a varredura de eventos pendentes
worker/        TarefaListener (consome a fila com ack manual), ApuracaoService
               (aplica os eventos e recalcula a tabela) e HeartbeatSender
frontend/      interface em Angular com as telas Registrar, Classificação e Cluster
docker/        Dockerfiles e a configuração do nginx
k8s/           manifestos do k3s
carga/         scripts do k6 e os resultados das medições
chaos/         script que observa o painel do cluster durante a queda de um worker
scripts/       VM do k3s no Mac, chaves da demonstração e testes sem Maven
docs/          proposta, requisitos, relatório técnico, apresentações e diagramas
```

O Hibernate cria as tabelas do banco quando o Dispatcher sobe (`ddl-auto: update`).

## API

| Método e caminho | O que faz |
|---|---|
| `POST /api/chaves` | Cria uma chave (3 a 5 equipes) e gera as partidas todos contra todos |
| `GET /api/chaves` | Lista as chaves |
| `GET /api/chaves/{id}/partidas` | Partidas da chave, com o estado de cada uma |
| `GET /api/chaves/{id}/classificacao` | Tabela gravada pelo worker, com a versão |
| `POST /api/resultados` | Registra um resultado: `eventoId`, `partidaId`, `placarMandante`, `placarVisitante` |
| `GET /api/eventos/{eventoId}` | Situação de um evento: PENDENTE, APLICADO ou SUPERADO |
| `GET /api/cluster` | Workers, estado de cada um, chaves de cada worker, teto e últimas mudanças no anel |
| `GET /api/consistencia` | Eventos pendentes, aplicados, aplicados mais de uma vez e chaves com tabela divergente |
| `POST /interno/heartbeats` | Heartbeat dos workers (o nginx bloqueia o acesso de fora) |

## Testes unitários

Precisa de JDK 21 e Maven 3.9.

```bash
mvn -pl core,cluster test
```

São 14 testes no `core` e 9 no `cluster`. Também dá para rodar sem Maven, com o JUnit Console Launcher: `bash scripts/testar-sem-maven.sh`.

## Rodando tudo numa máquina só (sem k3s)

Precisa do Docker com o Compose.

```bash
docker compose up --build
```

A interface abre em http://localhost:4200 e a API responde em http://localhost:8080. Na tela Registrar, o botão "Carregar exemplo do empate triplo" cria a chave com IFCE, IFG e IFSP e registra os três placares do caso de teste.

## Rodando no k3s (Mac)

O k3s só roda em Linux, então o script cria uma VM Ubuntu com o Multipass, instala o k3s e sobe o sistema. Deixe o Multipass instalado e o Docker Desktop aberto, porque as imagens são geradas nele.

```bash
bash scripts/k3s-no-mac.sh criar       # primeira vez: cria a VM e sobe tudo
bash scripts/k3s-no-mac.sh atualizar   # depois de mudar o código: imagens novas e banco zerado
bash scripts/k3s-no-mac.sh zerar       # só apaga o banco e sobe de novo
bash scripts/k3s-no-mac.sh ip          # endereço da interface
bash scripts/k3s-no-mac.sh medir       # TC-01, TC-02 e TF-01 no k3s, saída em carga/resultados/k3s/
```

O passo a passo completo está em `scripts/k3s-no-mac.md`. Numa máquina Linux não precisa de VM: instale o k3s e o Docker e rode `bash k8s/implantar.sh`.

Os manifestos ficam em `k8s/`. PostgreSQL e RabbitMQ rodam como StatefulSets de uma réplica. O Dispatcher é um Deployment de uma réplica com estratégia `Recreate`, porque o anel fica em memória e não podem existir dois. Os workers são um StatefulSet de três réplicas, e o nome do pod (`worker-0`, `worker-1`, `worker-2`) é o id do worker no anel e o nome da fila dele. A interface roda num nginx que repassa `/api` para o Dispatcher, e o Ingress do Traefik expõe tudo em `/`. Os parâmetros dos algoritmos estão em `01-configuracao.yaml`.

As probes usam o Actuator. Elas reiniciam o pod que trava, mas quem tira o worker do anel e passa as chaves dele adiante é o detector de falhas do grupo.

## Derrubando um worker

```bash
BASE=http://<ip> bash scripts/demo/criar-chaves-demo.sh
python3 chaos/observar_cluster.py --base http://<ip> --intervalo 0.2
kubectl -n apurador delete pod worker-1 --grace-period=0 --force
```

No painel Cluster, o worker fica SUSPEITO depois de uns 3 segundos e MORTO depois de uns 5, e as chaves dele passam para os outros. O botão "Conferir agora" mostra que nada ficou pendente nem foi aplicado duas vezes.

## Testes de carga com k6

```bash
k6 run -e BASE=http://<ip> -e CHAVES=30 -e TAXA=40 -e DURACAO=60s carga/rajada-resultados.js
k6 run -e BASE=http://<ip> -e USUARIOS=200 carga/consultas-simultaneas.js
```

A rajada reenvia 10% dos eventos de propósito, espera a fila esvaziar e confere a consistência no fim. Os resultados ficam em `carga/resultados/`, e o `LEIA-ME.txt` dessa pasta explica o que tem em cada uma.

## Documentação

A proposta de solução está em `docs/01-proposta/`. Em `docs/00-requisitos/` ficam o documento de requisitos, a especificação complementar e a matriz de rastreabilidade. O relatório técnico, em Word (ABNT) e em Markdown, está em `docs/03-relatorio/`, junto com as saídas dos testes. Os slides de POO e de SD estão em `docs/04-apresentacao/`, e os nove diagramas (fonte Mermaid e imagem) em `docs/diagramas/`.
