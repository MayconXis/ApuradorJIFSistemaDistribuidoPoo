# Relatório técnico: Apurador JIF

Sistema distribuído para a apuração da fase classificatória dos Jogos das Instituições Federais. Trabalho das disciplinas de Programação Orientada a Objetos e de Sistemas Distribuídos, Engenharia de Software, IFG Câmpus Inhumas, 2026. Professor: Leandro Alexandre Freitas.

Equipe: Maycon Douglas da Silva, Felype de Moura Lino e Silva e Maria Eduarda Mendonça Fernandes.

A versão formatada (ABNT NBR 10719) está em `relatorio-tecnico.docx`, nesta pasta.

## Resumo

Este relatório descreve o Apurador JIF, sistema desenvolvido como trabalho final das disciplinas de Programação Orientada a Objetos e de Sistemas Distribuídos. O sistema recebe os resultados das partidas da fase classificatória dos Jogos das Instituições Federais (JIF), calcula a classificação de cada chave pela regra da modalidade (futsal, voleibol e handebol) e informa o critério que decidiu cada posição. O cálculo fica em um módulo orientado a objetos escrito em Java puro. A parte distribuída usa um Gateway em Spring Boot, o RabbitMQ como middleware, três workers e o PostgreSQL, todos implantados no k3s. O grupo implementou dois algoritmos: hash consistente com carga limitada, que divide as chaves entre os workers, e um detector de falhas por heartbeat com tempo limite, que retira do anel o worker que para de responder e entrega as chaves dele a outro, com reprocessamento idempotente. Passaram os 14 testes unitários do domínio e os 9 dos algoritmos. Numa rajada de 40 resultados por segundo, com um worker derrubado no meio, nenhum resultado foi perdido nem aplicado duas vezes, e o worker foi declarado morto em 5,6 segundos.

Palavras-chave: Sistemas distribuídos. Hash consistente. Detecção de falhas. RabbitMQ. Kubernetes.

## 1 Introdução

Os Jogos das Instituições Federais (JIF) reúnem equipes dos institutos federais em várias modalidades. Na Etapa Nacional de 2026, a fase classificatória das modalidades coletivas é disputada em chaves de três a cinco equipes, todas contra todas (COJIF, 2026, Arts. 28 e 29). A classificação de cada chave depende de regras que mudam de uma modalidade para outra, tanto na pontuação quanto na lista de critérios de desempate (Arts. 61, 62, 66, 67 e 111 a 113).

O regulamento prevê boletins diários (Art. 14, parágrafo único, III) e dá à instituição até 2 horas depois de uma partida coletiva para protestar (Art. 135, parágrafo único). A tabela precisa sair rápido e precisa explicar cada posição, porque é com ela na mão que alguém decide se vai protestar.

O Apurador JIF recebe os resultados, calcula a classificação pela regra da modalidade e mostra o critério que decidiu cada posição. O cálculo é o modelo orientado a objetos feito para a disciplina de POO. Para a disciplina de Sistemas Distribuídos, o trabalho foi dividir esse processamento entre vários processos e mantê-lo correto quando um deles cai. O código, os manifestos e as instruções para reproduzir os testes estão no repositório do grupo: https://github.com/MayconXis/ApuradorJIFSistemaDistribuidoPoo.

O escopo cobre a fase classificatória em chaves, as modalidades futsal, voleibol e handebol, o registro e a retificação de resultados, a classificação com o critério decisivo e um painel do cluster com conferência de consistência. Ficaram de fora o WO, os cartões e as sanções como critério de desempate, os averages, as parciais de set, as modalidades individuais, o mata-mata e o login.

Supomos que os resultados chegam em rajada no fim das rodadas e que muita gente consulta a tabela ao mesmo tempo, mas não encontramos dado do JIF que confirme isso. A conta de uma chave é leve, então o que buscamos com a distribuição foi disponibilidade e consistência. Velocidade não era o problema.

A seção 2 resume os requisitos e as leituras que fizemos do regulamento. A seção 3 apresenta a arquitetura e a seção 4, as decisões de projeto. As seções 5 e 6 descrevem os dois algoritmos, a seção 7 mostra os conceitos de POO aplicados no domínio, a seção 8 traz os testes e a seção 9, as considerações finais. A base teórica veio dos livros de Coulouris et al. (2013) e de Tanenbaum e Van Steen (2007), indicados na disciplina.

## 2 Requisitos e regras do domínio

Os requisitos completos estão no documento de requisitos, feito no modelo da disciplina de Análise e Projeto de Sistemas (GUIMARÃES, 2024), e na especificação complementar, ambos na pasta docs/00-requisitos do repositório. A matriz de rastreabilidade liga cada requisito à classe que o atende e ao teste que o verifica. O Quadro 1 mostra os requisitos que mais pesaram no desenho.

*Quadro 1 - Requisitos principais e onde são atendidos*

| Requisito | O que pede | Onde é atendido |
| --- | --- | --- |
| RF-06 | Desempatar pela ordem de critérios de cada modalidade | core: Classificador e CriterioDesempate |
| RF-07 | Mostrar o critério que decidiu cada posição | core: Posicao.getCriterio() |
| RF-10 | Retificar um resultado e recalcular a chave | worker: ApuracaoService |
| RNF-01 | Continuar apurando quando um worker cai | cluster: DetectorDeFalhas e AnelDeHash.removerWorker |
| RNF-02 | Não perder nenhum resultado aceito | Evento gravado no banco antes de ir para a fila |
| RNF-03 | Não aplicar nenhum resultado duas vezes | eventoId único e estado APLICADO na mesma transação |
| RNF-04 | Aplicar os eventos de uma chave em ordem | Uma chave por worker, trava da chave e ordem por seq |
| RNF-05 | Nenhum worker acima do teto de carga | cluster: AnelDeHash com carga limitada |

### 2.1 Lacunas do regulamento

Algumas situações não estão definidas no regulamento, e precisamos escolher uma leitura para cada uma. Elas estão registradas como suposições no Quadro 2 e precisam ser confirmadas com a Comissão Técnica do JIF. A mais importante é a SUP-01, porque muda o resultado do caso de teste principal. Ela fica no método Classificador.desempatar, que chama a si mesmo para o grupo de equipes que continua empatado.

*Quadro 2 - Suposições adotadas para as lacunas do regulamento*

| Código | Lacuna | Leitura adotada |
| --- | --- | --- |
| SUP-01 | Empate de três equipes que se reduz a duas: a lista de critérios recomeça? | Recomeça. O confronto direto volta a valer para as duas |
| SUP-02 | Placar do WO | Fora do escopo |
| SUP-03 | Cálculo do average | Fora do escopo. No vôlei usamos saldo de sets e sets vencidos |
| SUP-04 | Quais jogos contam nas estatísticas | Todos os jogos da chave |
| SUP-05 | Sanções no handebol | Fora do escopo |
| SUP-06 | Sorteio | Acontece fora do sistema. A tabela mostra "Sorteio" como critério |
| SUP-07 | Estados de uma partida | AGENDADA, HOMOLOGADA e RETIFICADA |
| SUP-08 | Efeito de um protesto aceito | Tratado como retificação do resultado |

### 2.2 O caso do empate triplo

O caso de teste principal é uma chave de futsal com IFCE, IFG e IFSP e três jogos: IFCE 4 x 1 IFG, IFG 3 x 1 IFSP e IFSP 4 x 3 IFCE. Cada equipe venceu uma vez e terminou com 3 pontos.

Com três equipes empatadas, o confronto direto não se aplica. O número de vitórias também não separa ninguém, porque cada uma venceu um jogo. O saldo de gols separa: IFCE +2, IFG -1 e IFSP -1, e o IFCE fica em 1º.

Restam IFG e IFSP, empatados em -1. Pela SUP-01, a lista de critérios recomeça para as duas, e o confronto direto passa a valer: IFG 3 x 1 IFSP, então o IFG fica em 2º. Se a lista não recomeçasse, o critério seguinte seria gols marcados, e o IFSP, com 5 gols, passaria o IFG, que marcou 4. O teste EmpateTriploTest confere a leitura adotada e espera a ordem IFCE, IFG e IFSP, com os critérios "Saldo de gols", "Confronto direto" e "Confronto direto".

## 3 Arquitetura

A Figura 1 mostra os componentes do sistema e como eles se comunicam.

*Figura 1 - Componentes do sistema*

![Figura 1 - Componentes do sistema](../diagramas/04-componentes.png)

A interface, feita em Angular, tem três telas: registrar resultado, ver a classificação e acompanhar o cluster. Ela fala apenas com o Gateway, por REST. O Gateway e o Dispatcher rodam no mesmo processo Spring Boot. O Gateway valida o resultado e grava o evento no PostgreSQL. O Dispatcher escolhe o worker dono da chave, publica um aviso na fila desse worker, recebe os heartbeats e reatribui as chaves quando um worker cai.

O RabbitMQ tem uma fila durável por worker, com confirmação manual. Cada worker, também em Spring Boot, consome a própria fila, aplica os eventos pendentes da chave e recalcula a tabela usando o módulo core. O banco guarda as chaves, as partidas, os eventos e as posições. O domínio (modalidades, critérios e classificador) e os dois algoritmos ficam em módulos Java puros, sem Spring, o que permite testá-los sem banco e sem rede. O k3s executa os containers, recria o pod que cai e expõe a interface pelo Traefik.

### 3.1 O caminho de um resultado

A Figura 2 mostra a sequência do registro de um resultado, que acontece nos passos abaixo:

*Figura 2 - Sequência do registro de um resultado*

![Figura 2 - Sequência do registro de um resultado](../diagramas/06-sequencia-registro.png)

a) a interface envia POST /api/resultados com um eventoId gerado no navegador. Se o mesmo eventoId chegar de novo, nenhum evento novo é criado;
b) o Gateway valida o placar pela regra da modalidade. Um placar inválido volta com o código 400 e o motivo em português;
c) o Gateway grava o evento como PENDENTE, com um número de sequência gerado pelo banco (seq), e só depois responde 202;
d) o Coordenador pergunta ao anel quem é o dono da chave e publica na fila desse worker uma mensagem com o id da chave;
e) o worker recebe a mensagem, trava a linha da chave no banco, lê os eventos pendentes em ordem de seq, aplica cada um na partida, recalcula a tabela inteira e grava tudo na mesma transação;
f) só depois de a transação terminar o worker confirma a mensagem (ack);
g) a interface consulta a classificação a cada 2 segundos.

### 3.2 Implantação no k3s

*Figura 3 - Implantação no k3s*

![Figura 3 - Implantação no k3s](../diagramas/05-implantacao-k3s.png)

O Dispatcher roda como um Deployment com uma réplica, para que nunca existam dois anéis em memória. Os workers rodam como StatefulSet (KUBERNETES, 2026b), porque o nome do pod (worker-0, worker-1 e worker-2) é o identificador do worker no anel e o nome da fila dele, e o k3s recria o pod com o mesmo nome. PostgreSQL e RabbitMQ também rodam como StatefulSets. A interface é servida por um nginx que repassa /api ao Dispatcher, e o Traefik, que já vem no k3s, faz o Ingress. As tabelas são criadas pelo Hibernate quando o Dispatcher sobe. Os manifestos estão na pasta k8s do repositório.

## 4 Decisões de projeto

Escolhemos o RabbitMQ como middleware porque ele oferece fila durável, confirmação manual e reentrega da mensagem quando o consumidor cai (RABBITMQ, 2026), que era o que o problema pedia. O Kafka foi descartado porque um log particionado é mais do que o volume de uma competição exige, e o histórico dos eventos já fica no PostgreSQL. O gRPC também foi descartado, porque a chamada direta faria o Gateway depender de o worker estar de pé naquele instante.

Como VIM, usamos o k3s, que é um Kubernetes completo instalado com um binário só, roda em notebook e recria o pod que cai (K3S, 2026). O Docker Swarm é menos usado e o grupo queria aprender Kubernetes. O OpenStack seria pesado demais para as máquinas que tínhamos. Os recursos nativos do k3s, como as probes (KUBERNETES, 2026a) e a recriação de pods, complementam os algoritmos do grupo, mas não os substituem.

No backend usamos Spring Boot, que já traz AMQP, JPA e Actuator, e o grupo já conhecia Java. O Quarkus daria um ganho pequeno com mais coisa para aprender. Na interface usamos Angular, que o grupo vinha estudando. Com Thymeleaf, a tela ficaria misturada com o Gateway. O Quadro 3 reúne as demais decisões de implementação.

*Quadro 3 - Decisões de implementação e alternativas descartadas*

| Decisão | Escolha e motivo | Alternativa descartada |
| --- | --- | --- |
| Ordem de gravação | Evento no banco antes da fila. Se a publicação falhar, o evento continua lá e a varredura avisa de novo | Publicar direto na fila: se o RabbitMQ cair, o resultado se perde |
| Conteúdo da mensagem | Só o id da chave. O worker lê os pendentes do banco, e uma mensagem repetida não causa problema | Resultado inteiro na mensagem: a ordem e a deduplicação ficariam por conta da fila |
| Filas | Uma por worker, que recebe só as chaves dele | Fila única com vários consumidores: dois workers pegariam a mesma chave |
| Dispatcher | Uma réplica, porque o anel fica em memória | Várias réplicas: exigiriam combinar o anel entre elas |
| Exclusão por chave | Trava da linha no PostgreSQL (PESSIMISTIC_WRITE), que some se o processo cair | Trava distribuída com Redis: mais uma peça para operar |
| Recálculo da tabela | Do zero a cada aplicação. Uma chave tem no máximo 10 jogos | Cálculo incremental: uma retificação teria de desfazer contas |
| Atualização da tela | Consulta a cada 2 s, que passa por qualquer proxy | WebSocket: prenderia conexões no Dispatcher, que é uma réplica só |

## 5 Algoritmo de balanceamento de carga

Para dividir as chaves entre os workers usamos hash consistente com carga limitada. A técnica foi proposta por Mirrokni, Thorup e Zadimoghaddam (2018) como extensão do hash consistente de Karger et al. (1997). A implementação é nossa, na classe AnelDeHash do módulo cluster.

### 5.1 Funcionamento

Workers e chaves ocupam posições num anel de números. Cada worker aparece em 64 pontos do anel, chamados de pontos virtuais, para que a divisão fique mais uniforme. A chave vai para o primeiro worker que aparece adiante da posição dela. Se esse worker já estiver no teto de carga, a chave passa para o próximo. A carga de um worker é o número de chaves que ele tem, e o teto, com c chaves e w workers, é calculado assim:

```
teto = max(1, arredonda_para_cima((1 + folga) × c / w))
```

Com folga de 0,25, nenhum worker passa de 25% acima da média. Esse valor é uma suposição nossa e não foi calibrado. O Código 1 mostra o algoritmo em pseudocódigo.

*Código 1 - Pseudocódigo do anel de hash com carga limitada*

```
posição(texto) = primeiros 8 bytes do MD5(texto)

donoDe(chave):
    se a chave já tem dono: devolve o dono
    se não há workers: devolve nada
    teto ← calcularTeto(chaves + 1)
    para cada ponto do anel, a partir de posição(chave), dando a volta:
        se carga(worker do ponto) < teto: esse worker vira o dono; devolve

removerWorker(w):
    tira os 64 pontos de w do anel
    as chaves de w ficam sem dono e passam por donoDe de novo
    (as chaves dos outros workers não mudam)

adicionarWorker(w):
    coloca os 64 pontos de w no anel
    para cada worker acima do novo teto:
        as chaves que passam do teto passam por donoDe de novo
```

### 5.2 Por que não round-robin

Os resultados de uma mesma chave precisam ser aplicados por um processo de cada vez e em ordem, porque a tabela depende de todos os jogos da chave. Com round-robin, o primeiro evento da chave A iria para o worker 1 e o segundo para o worker 2, e os dois recalculariam a mesma tabela ao mesmo tempo. O hash consistente dá afinidade: a chave A vai sempre para o mesmo worker enquanto ele estiver vivo. O teto corrige o defeito do hash consistente puro, que pode concentrar chaves num worker por azar na posição dos pontos.

### 5.3 Testes do algoritmo

O AnelDeHashTest confere, em memória, que a mesma chave vai sempre para o mesmo worker; que, com 30 chaves e 3 workers, ninguém passa do teto de 13; que, quando um worker sai, só as chaves dele mudam de dono; que, quando ele volta, ninguém fica acima do teto; e que, sem workers, nenhuma chave recebe dono. A saída está em docs/03-relatorio/saida-dos-testes/cluster.txt.

## 6 Algoritmo de tolerância a falhas

O algoritmo tem três partes: detectar o worker que caiu, reatribuir as chaves dele e reprocessar os eventos sem duplicar nada. A Figura 4 mostra a sequência completa.

*Figura 4 - Sequência da queda de um worker*

![Figura 4 - Sequência da queda de um worker](../diagramas/07-sequencia-queda-worker.png)

### 6.1 Detecção por heartbeat com tempo limite

Cada worker envia um heartbeat ao Dispatcher a cada segundo, pela classe HeartbeatSender. O DetectorDeFalhas guarda o instante do último heartbeat de cada worker e, a cada segundo, classifica o worker pelo tempo de silêncio: VIVO, SUSPEITO (mais de 3 s) ou MORTO (mais de 5 s). Esses tempos também são suposições. Só o worker MORTO sai do anel. O estado SUSPEITO existe para o painel mostrar o atraso antes da decisão.

É o detector por tempo limite descrito por Chandra e Toueg (1996). Ele pode declarar morto um worker que só está lento, e por isso a correção do sistema não pode depender de ele acertar. O Código 2 mostra as duas operações do detector. O instante atual entra como parâmetro, o que permite ao teste avançar o tempo sem esperar.

*Código 2 - Pseudocódigo do detector de falhas*

```
registrarHeartbeat(w, agora):
    último[w] ← agora
    anterior ← estado[w];  estado[w] ← VIVO
    devolve verdadeiro se w é novo ou estava suspeito ou morto

verificar(agora):
    para cada w que não está MORTO:
        silêncio ← agora - último[w]
        novo ← MORTO se silêncio > 5 s, SUSPEITO se silêncio > 3 s, senão VIVO
        se mudou: estado[w] ← novo; w entra na lista de quem mudou
```

### 6.2 Reatribuição das chaves

O Coordenador do Dispatcher executa o verificar a cada segundo. Quando um worker vira MORTO, ele chama anel.removerWorker, que devolve as chaves que eram dele, e publica um aviso para o novo dono de cada uma. Quando o worker volta a mandar heartbeat, ele entra de novo no anel.

### 6.3 Reprocessamento sem duplicação

O Código 3 mostra o processamento de uma chave no worker, feito pela classe ApuracaoService.

*Código 3 - Processamento de uma chave no worker*

```
processar(chave):
    numa transação, com a linha da chave travada:
        pendentes ← eventos PENDENTES da chave, em ordem de seq
        se não há pendentes: termina (mensagem repetida ou atrasada)
        para cada evento:
            se a partida já tem resultado com seq maior: marca SUPERADO
            senão: grava o placar na partida e marca o evento APLICADO
        recalcula a tabela com o Classificador e grava
    ack só depois de a transação terminar
```

Nenhum resultado aceito se perde, porque o evento está no banco antes da resposta 202. Se a publicação falhar, a varredura do Coordenador, que roda a cada 5 segundos e procura eventos pendentes há mais de 10 segundos, avisa de novo. Se o worker cair antes do ack, o RabbitMQ entrega a mensagem de novo. Se o worker for declarado morto, o novo dono recebe um aviso.

Nenhum resultado é aplicado duas vezes. O evento é marcado como APLICADO na mesma transação que grava o placar, então as duas coisas acontecem juntas ou nenhuma acontece. Uma mensagem repetida encontra o evento já aplicado e não faz nada. Se dois workers tocarem a mesma chave durante uma reatribuição, a trava da linha (POSTGRESQL GLOBAL DEVELOPMENT GROUP, 2026) faz um esperar o outro, e o eventoId é único no banco.

A ordem também se mantém: os pendentes são aplicados em ordem de seq, e um resultado mais antigo que chega depois de um mais novo é marcado como SUPERADO.

### 6.4 Limitação assumida

O Dispatcher guarda o anel em memória e roda em uma réplica, então é um ponto único de falha. Se ele cair, ninguém registra resultado até o k3s recriar o pod. Nenhum evento aceito se perde, porque já está no banco. Quando ele volta, o anel é refeito com os heartbeats que voltam a chegar, e a varredura avisa o que estiver pendente. A evolução seria uma eleição de líder entre duas réplicas.

## 7 Aplicação dos conceitos de POO

O módulo core não depende do Spring e compila e roda os testes só com o JDK. A Figura 5 mostra as classes do módulo, e o Quadro 4 relaciona os conceitos da disciplina com o lugar onde aparecem no código.

*Figura 5 - Diagrama de classes do módulo core*

![Figura 5 - Diagrama de classes do módulo core](../diagramas/03-classes-core.png)

*Quadro 4 - Conceitos de POO no módulo core*

| Conceito | Onde aparece | O que mostra |
| --- | --- | --- |
| Classe abstrata | Modalidade | Tem a pontuação padrão (3, 1, 0) e obriga cada modalidade a definir a sua lista de critérios, no método abstrato criterios() |
| Herança | Futsal, Handebol e Voleibol estendem Modalidade | Futsal e handebol usam a pontuação da classe mãe. O vôlei sobrescreve pontosPara e validar |
| Interface | CriterioDesempate, com 5 implementações | O Classificador só conhece a interface |
| Polimorfismo | Classificador.separar chama criterio.comparar(a, b, partidas) | Cada critério responde com a sua regra. Uma modalidade nova não muda o Classificador |
| Encapsulamento | Atributos privados em todas as classes. Campanha.registrar tem acesso de pacote | A campanha de uma equipe só muda quando a Chave registra uma partida validada |
| Modificadores de acesso | public na API, protected no construtor de Modalidade, pacote em Campanha, private nos auxiliares do Classificador |  |
| Composição | Chave tem um Map<String, Campanha> e uma List<Partida> |  |
| Pacotes | core.modalidade, core.desempate e core.tabela | Regras, critérios e cálculo ficam separados |
| Coleções | Classificador monta a tabela e os grupos em ArrayList; Chave guarda as campanhas num LinkedHashMap |  |

O módulo cluster também é Java puro (Figura 6). O AnelDeHash e o DetectorDeFalhas não sabem nada de RabbitMQ nem de banco, e por isso os testes deles rodam em menos de um segundo.

*Figura 6 - Diagrama de classes do módulo cluster*

![Figura 6 - Diagrama de classes do módulo cluster](../diagramas/09-classes-cluster.png)

## 8 Testes e resultados

### 8.1 Plano de testes

O Quadro 5 resume os níveis de teste. Os testes unitários rodaram com Maven e também com javac e o JUnit Console Launcher, pelo script scripts/testar-sem-maven.sh. As saídas estão em docs/03-relatorio/saida-dos-testes.

*Quadro 5 - Plano de testes*

| Nível | Testes | Ferramenta | Situação |
| --- | --- | --- | --- |
| Unitário do core | EmpateTriploTest, ModalidadeTest e ChaveTest | JUnit 5 | 14 testes passando |
| Algoritmos | AnelDeHashTest e DetectorDeFalhasTest | JUnit 5 | 9 testes passando |
| Sistema inteiro | Roteiro de demonstração por curl e pela interface | PostgreSQL, RabbitMQ, Dispatcher e 3 workers | Executado em 01/12/2026 |
| Carga | TC-01 (rajada de resultados) e TC-02 (consultas simultâneas) | k6 (GRAFANA LABS, 2026) | Executado em 01/12/2026 |
| Falha | TF-01 (worker derrubado no meio da rajada) | kill -9 e kubectl delete pod | Executado em 01/12/2026 |

### 8.2 Resultados

As rodadas de carga e de falha foram feitas em 01/12/2026, com o Dispatcher e os três workers como processos locais, PostgreSQL 16 e RabbitMQ 3.12, numa máquina Linux com 2 CPUs e 8 GB de memória, e com o k6 na mesma máquina. A Tabela 1 traz os resultados. As saídas estão em carga/resultados/fora-do-k3s.

*Tabela 1 - Resultados dos testes de carga e de falha*

| Teste | Meta | Resultado |
| --- | --- | --- |
| TC-01: 40 resultados/s por 60 s em 30 chaves, com 10% de reenvios | 0 perdidos e 0 duplicados | 2401 registros e 0 falhas. Na conferência final, 0 pendentes, 0 aplicados duas vezes e 0 chaves divergentes |
| TC-01: latência do registro (p95) | Linha de base | 35,8 ms |
| TC-02: 200 usuários consultando a classificação | Linha de base | 7582 consultas, p95 de 5,7 ms e 0% de falhas |
| TF-01: rajada com o worker-2 morto aos 25 s | 0 perdidos e 0 duplicados | 0 pendentes, 0 aplicados duas vezes e 0 de 60 chaves divergentes |

No TC-01, 207 dos 229 reenvios foram reconhecidos como repetidos. Os outros 22 tinham identificadores que ainda não haviam sido enviados, então foram tratados como resultados novos, o que está correto. Como o k6 dividia a CPU com o sistema, as latências servem de linha de base e não de previsão. Os zeros da Tabela 1 valem para essas rodadas, nesse ambiente.

A Tabela 2 detalha o TF-01. No meio da rajada, o worker-2 foi encerrado com kill -9 aos 25 segundos.

*Tabela 2 - Queda do worker-2 durante a rajada (TF-01)*

| Medição | Resultado |
| --- | --- |
| Worker passou a SUSPEITO | Silêncio de 3623 ms na primeira leitura fora de VIVO |
| Worker declarado MORTO e as 14 chaves dele com novo dono | 5642 ms depois da queda (± 200 ms) |
| Eventos pendentes no fim | 0 |
| Eventos aplicados mais de uma vez | 0 |
| Chaves com tabela divergente | 0 de 60 |
| Latência do registro (p95) | 6,2 ms |

Os 5,6 segundos batem com o desenho do detector: 5 segundos de tempo limite mais até 1 segundo até a próxima verificação. Também rodamos o TC-01 com o sistema implantado no k3s, numa VM Ubuntu criada com o Multipass num MacBook Air. Foram 2401 registros sem falhas, e a conferência final não encontrou eventos pendentes, aplicados duas vezes nem chaves divergentes.

### 8.3 O painel do cluster durante uma queda

As Figuras 7 e 8 são capturas da interface rodando com o sistema real, em 01/12/2026, com as sete chaves da demonstração. Na primeira, os três workers estão vivos. Na segunda, alguns segundos depois do kill -9 no worker-1, ele aparece como MORTO, as três chaves dele já passaram para os outros dois e a conferência mostra 0 pendentes, 0 aplicados mais de uma vez e 0 chaves divergentes.

*Figura 7 - Painel do cluster com os três workers vivos*

![Figura 7 - Painel do cluster com os três workers vivos](../04-apresentacao/telas/tela-cluster-antes.png)

*Figura 8 - Painel do cluster depois da queda do worker-1*

![Figura 8 - Painel do cluster depois da queda do worker-1](../04-apresentacao/telas/tela-cluster-morto.png)

## 9 Considerações finais

O Apurador JIF calcula a classificação das chaves pela regra de cada modalidade, mostra o critério de cada posição e continua apurando quando um worker cai. Nos testes, nenhum resultado aceito se perdeu ou foi contado duas vezes, inclusive com um worker derrubado no meio de uma rajada, e as chaves do worker caído passaram para outro em cerca de 5,6 segundos. O modelo de POO ficou isolado no módulo core, e os dois algoritmos de Sistemas Distribuídos ficaram no módulo cluster, os dois sem dependência de framework.

O sistema tem limitações que assumimos. O Dispatcher é um ponto único de falha, e o PostgreSQL e o RabbitMQ rodam numa instância cada, com a durabilidade vindo do disco e não de réplicas. A queda de worker foi medida com processos locais; no k3s rodamos apenas o TC-01. A folga de 25%, os 64 pontos virtuais e os tempos de 3 e 5 segundos não foram calibrados. Quando um worker volta, só saem chaves de quem ficou acima do teto, então ele pode ficar com pouca carga até chegarem chaves novas. O detector pode declarar morto um worker que só está lento, o que causa uma reatribuição desnecessária, embora a trava da chave e a idempotência evitem conta dupla. O sistema também não tem autenticação, e as leituras do regulamento precisam ser confirmadas com a Comissão Técnica do JIF.

Como trabalhos futuros, ficam medir a queda de worker no k3s e calibrar a folga e os tempos do detector; incluir os critérios que ficaram de fora (cartões, sanções, averages, WO e parciais de set); implementar a eleição de líder entre duas réplicas do Dispatcher; usar RabbitMQ com três nós e PostgreSQL com réplica de leitura; e acrescentar o mata-mata, as modalidades individuais, a autenticação por perfil e a exportação do boletim diário em PDF.

## Referências

CHANDRA, T. D.; TOUEG, S. Unreliable failure detectors for reliable distributed systems. **Journal of the ACM**, New York, v. 43, n. 2, p. 225-267, 1996.

COJIF. **Regulamento dos Jogos das Instituições Federais**: etapa nacional 2026. Goiânia, 2026. Disponível em: https://portal.redefederal.org.br/images/Documentos/regulamento-etapa-nacional.pdf. Acesso em: 16 nov. 2026.

COULOURIS, G. et al. **Sistemas distribuídos**: conceitos e projeto. 5. ed. Porto Alegre: Bookman, 2013.

GRAFANA LABS. **Grafana k6 documentation**. [S. l.], 2026. Disponível em: https://grafana.com/docs/k6/latest/. Acesso em: 16 nov. 2026.

GUIMARÃES, N. F. **Modelo de documento de requisitos 2024**. Inhumas: IFG, 2024. Material da disciplina de Análise e Projeto de Sistemas.

K3S. **K3s documentation**. [S. l.], 2026. Disponível em: https://docs.k3s.io. Acesso em: 16 nov. 2026.

KARGER, D. et al. Consistent hashing and random trees: distributed caching protocols for relieving hot spots on the World Wide Web. In: ACM SYMPOSIUM ON THEORY OF COMPUTING, 29., 1997, El Paso. **Proceedings** [...]. New York: ACM, 1997.

KUBERNETES. **Configure liveness, readiness and startup probes**. [S. l.], 2026a. Disponível em: https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/. Acesso em: 16 nov. 2026.

KUBERNETES. **StatefulSets**. [S. l.], 2026b. Disponível em: https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/. Acesso em: 16 nov. 2026.

MIRROKNI, V.; THORUP, M.; ZADIMOGHADDAM, M. Consistent hashing with bounded loads. In: ACM-SIAM SYMPOSIUM ON DISCRETE ALGORITHMS, 29., 2018, New Orleans. **Proceedings** [...]. Philadelphia: SIAM, 2018.

POSTGRESQL GLOBAL DEVELOPMENT GROUP. **PostgreSQL 16 documentation**: explicit locking. [S. l.], 2026. Disponível em: https://www.postgresql.org/docs/16/explicit-locking.html. Acesso em: 16 nov. 2026.

RABBITMQ. **Consumer acknowledgements and publisher confirms**. [S. l.], 2026. Disponível em: https://www.rabbitmq.com/docs/confirms. Acesso em: 16 nov. 2026.

TANENBAUM, A. S.; VAN STEEN, M. **Sistemas distribuídos**: princípios e paradigmas. 2. ed. São Paulo: Pearson Prentice Hall, 2007.
