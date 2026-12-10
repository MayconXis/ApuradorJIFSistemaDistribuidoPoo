const N = [];

N.push(`Tempo: 55 s.

Boa noite. Eu sou o Maycon, e aqui comigo estão o Felype e a Maria Eduarda. Em POO, a gente propôs um sistema para apurar a classificação das competições do JIF, os Jogos das Instituições Federais. Agora trouxemos a mesma ideia para Sistemas Distribuídos.
Olhem a tabela ao lado. Três equipes, três pontos cada. Quem passa direto para a semifinal? Os placares são fictícios, só para ilustrar. Quem decide isso é um conjunto de regras, e ele muda de uma modalidade para outra.
Em POO, a pergunta era como calcular isso. Agora a pergunta é outra: como entregar o resultado certo, mesmo quando alguma coisa falha e muita gente consulta ao mesmo tempo? Vou passar para o Felype, que mostra de onde veio essa ideia.`);

N.push(`Tempo: 1 min.

O JIF Goiás de 2026 foi a décima segunda edição. Reuniu cerca de mil estudantes dos 14 câmpus do IFG, em Goiânia, de 24 a 28 de agosto. O nosso câmpus jogou basquete, handebol, vôlei, vôlei de praia, xadrez, tênis de mesa e atletismo. E a etapa nacional, também em Goiânia, de 18 a 23 de outubro, teve 11 modalidades e o IFG como anfitrião.
Como funciona hoje: o boletim técnico com os resultados é emitido pelos professores de Educação Física e publicado todo dia em PDF. O regulamento nacional fala de sistema informático para inscrição e credenciamento, mas não cita nenhum sistema para apurar a classificação. Pelo que a gente levantou, a conta é feita à mão ou em planilha. Não achamos documento que descreva o processo, então ainda falta confirmar com a Educação Física do câmpus.`);

N.push(`Tempo: 1 min 20 s.

Por que isso é difícil? Porque cada modalidade tem a sua regra, e todas estão no regulamento nacional de 2026.
No futsal e no handebol, vitória vale 3, empate 1 e derrota 0. No vôlei não existe empate, e os pontos dependem do placar em sets: ganhar por 2 a 0 vale 3, ganhar por 2 a 1 vale 2, e quem perde por 1 a 2 ainda leva 1 ponto.
O WO também muda. No vôlei é fixo: 2 sets a 0, com parciais de 25 a 0. No futsal e no handebol, o placar do WO é o maior da fase dentro da chave, ou seja, depende dos outros jogos.
E o desempate. Entre duas equipes, as três modalidades começam pelo confronto direto. Entre três ou mais, futsal e vôlei tiram o confronto direto da lista. O handebol troca a lista por outra, com 13 critérios, em que o confronto direto vira uma tabela só com os jogos entre as empatadas. Reparem também que o futsal olha gols marcados antes de gols sofridos, e o handebol faz o contrário.`);

N.push(`Tempo: 1 min 10 s.

Agora, de onde vem esta proposta. Em POO, o resultado foi um motor de regras em Java. Entram as súmulas, que são os registros oficiais dos jogos, com o placar. O motor atualiza a pontuação das equipes e aplica os desempates da modalidade, na ordem do regulamento. Esse motor continua sendo o coração do sistema. Aqui ele roda dentro dos workers, que são os processos que apuram.
O que muda é tudo ao redor dele. E por que distribuir? Por três motivos. Primeiro, as súmulas nascem em vários lugares ao mesmo tempo, então a apuração não pode depender de um processo só. Segundo, depois de cada jogo muita gente abre a tabela, então ela precisa responder rápido e certa. Esses dois são o que a gente espera ver no evento, não temos dado do JIF sobre isso.
O terceiro está no regulamento. A instituição tem duas horas para protestar depois de uma partida coletiva. Nesse prazo, a classificação não pode sair do ar nem perder um jogo.`);

N.push(`Tempo: 1 min 10 s.

Este é o desenho do sistema. Ele tem dois caminhos. O de escrita: o mesário registra o resultado na interface, que manda para o Gateway. O Gateway grava o evento no PostgreSQL e só depois publica um aviso na fila do worker dono daquela chave. Quem decide o dono é o anel de hash, que fica no Dispatcher. O worker pega o aviso, aplica o resultado com o motor de regras e grava a classificação no banco.
O de leitura: estudantes e técnicos abrem a tabela pela mesma interface, e o Gateway lê a classificação no banco. A linha tracejada é o heartbeat. Cada worker avisa o Dispatcher a cada segundo que está vivo.
Tudo roda dentro do Kubernetes, no k3s. Em verde está o código que a gente escreve, em cinza o software de terceiros. O balanceamento fica no Dispatcher, e a tolerância a falhas fica entre o Dispatcher e os workers.
Os pontos fracos do desenho são o banco e o Gateway, que são um só cada. Isso aparece no slide de limites. Agora, por que escolhemos essas ferramentas.`);

N.push(`Tempo: 1 min 45 s.

Começo pelo middleware, o programa que faz a comunicação entre as partes do sistema. A gente escolheu o RabbitMQ, por três motivos.
Primeiro, a fila desacopla o Gateway dos workers. Pensem numa caixa de correio: o Gateway coloca o aviso na caixa e segue a vida. Ele não precisa que o worker esteja de pé naquele instante.
Segundo, o worker só confirma depois de processar. Se ele cair no meio, a mensagem volta para a caixa. Assim nada se perde por causa de um worker que caiu.
Terceiro, cada worker tem a sua própria fila, durável, e só recebe as chaves que são dele. É isso que garante que uma chave é apurada por um worker de cada vez. A gente também avaliou o gRPC e o Kafka.
Agora o VIM, que é quem implanta e gerencia o sistema. Escolhemos o k3s, também por três motivos. É um Kubernetes completo, instalado com um binário só, e roda em notebook. Ele recria os pods que caem e tira do Service os que não estão prontos. E o StatefulSet dá um nome fixo a cada worker, que é o id dele no anel e o nome da fila. A gente também avaliou o OpenStack e o Docker Swarm.
Pelo enunciado, os recursos nativos só complementam. Os algoritmos de tolerância a falhas e de balanceamento são código nosso.`);

N.push(`Tempo: 1 min 40 s.

O algoritmo de tolerância a falhas tem duas partes: a escrita, e o que acontece quando um worker cai.
Na escrita, o objetivo é o resultado não se perder e não contar duas vezes. A interface envia o resultado com um id único. O Gateway grava o evento no banco, e só depois publica o aviso na fila. O worker aplica o resultado, recalcula a tabela e só então confirma. Se ele cair antes de confirmar, a mensagem volta, e quando for processada de novo o evento já está aplicado e não conta outra vez. Isso é o processamento idempotente. Se um aviso se perder no caminho, uma varredura no Gateway acha os eventos pendentes no banco e avisa de novo.
Agora a queda. Cada worker manda um sinal de vida, o heartbeat, para o Dispatcher a cada segundo. Se fica mais de 3 segundos em silêncio, vira suspeito, o que só aparece no painel. Com mais de 5 segundos, é declarado morto e sai do anel de hash. As chaves dele passam para os outros workers, sem ninguém passar do teto, e o novo dono aplica os eventos pendentes daquela chave sem duplicar.
O Kubernetes também recria o pod que caiu, com o mesmo nome. Mas isso é só um complemento: o algoritmo é nosso.`);

N.push(`Tempo: 1 min 15 s.

O segundo algoritmo é o de balanceamento de carga. A gente escolheu o hash consistente com carga limitada. Pensem num relógio. Cada worker ocupa vários pontos no mostrador, e cada chave cai numa posição. A chave vai para o primeiro worker que aparece adiante dela, como a chave A no desenho.
O problema do hash puro é o azar: um worker pode acabar com chaves demais. Por isso existe o teto, que é a média de chaves por worker mais 25%. Se o worker adiante já está no teto, a chave pula para o próximo. E quando um worker morre, ele sai do anel e só as chaves dele mudam de dono. As dos outros ficam onde estão.
Por que não revezar, o round-robin? Porque os resultados de uma mesma chave precisam ir sempre ao mesmo worker e em ordem. A tabela depende de todos os jogos da chave, e com revezamento dois workers recalculariam a mesma tabela ao mesmo tempo.
A técnica é de Mirrokni, Thorup e Zadimoghaddam, de 2018. A implementação é nossa, em Java puro.`);

N.push(`Tempo: 1 min 20 s.

Para mostrar que funciona, a gente planejou três testes, cada um com um critério para passar.
O primeiro é a rajada de resultados, com o k6. São 40 resultados por segundo durante um minuto, em 30 chaves, e 10% deles são reenvios do mesmo resultado, de propósito. Passa se nenhum resultado sumir, nenhum contar duas vezes e todas as tabelas baterem com um recálculo feito do zero.
O segundo são consultas simultâneas, também com o k6. Duzentos usuários virtuais abrem a classificação ao mesmo tempo. Passa se o p95, que é o tempo em que 95% das requisições respondem, e os erros ficarem abaixo de limites que a gente define depois de medir o sistema sem falhas.
O terceiro é a queda de um worker. No meio da rajada, derrubamos um pod worker com o kubectl. Passa se as chaves dele passarem para outro worker, nada sumir e nada contar duas vezes. A gente também mede quanto tempo a detecção demora.
Na demonstração, vamos registrar os jogos da Chave A, derrubar um worker e mostrar a tabela fechando certa e o painel do cluster.`);

N.push(`Tempo: 1 min 15 s.

Agora os limites da proposta.
O que fica de fora: o banco é um só, então se o PostgreSQL cair, a apuração para. O Gateway roda em uma réplica, porque o anel fica na memória dele. Se ele cair, o registro espera o k3s recriar o pod, mas nada que já foi aceito se perde, porque está no banco. Também ficam de fora WO, cartões, sanções e averages como critério, as eliminatórias e o login.
Escolhas nossas que dá para discutir: distribuir se justifica por disponibilidade, não por desempenho, porque a conta da classificação é leve. O detector por tempo limite pode declarar morto um worker que só está lento. Se isso acontecer, a trava da chave no banco e a idempotência impedem conta dupla. E a idempotência depende de a interface gerar um id único.
O que falta confirmar: quantos nós o grupo consegue rodar nos notebooks, como as consultas se comportam no JIF de verdade, já que não temos dados do evento, e a folga do teto e os tempos do detector, que vão sair dos testes.`);

N.push(`Tempo: 25 s.

Estas são as fontes. As regras do JIF vieram do regulamento da etapa nacional de 2026, e os dados do evento, das páginas do IFG. A parte técnica veio da documentação de cada ferramenta e dos dois artigos dos algoritmos. Ao lado estão as suposições que ainda precisam de confirmação.
Obrigado, professor. Ficamos à disposição para as perguntas.`);

module.exports = { notas: N };
