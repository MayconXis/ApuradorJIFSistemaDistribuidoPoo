const N = [];

N.push(`Fala: Maycon. Tempo: 30 s.

Agora a parte de Sistemas Distribuídos do mesmo projeto. No bloco de POO a gente mostrou como a classificação é calculada. Aqui a pergunta é outra: como essa apuração roda em vários processos e continua certa quando um deles cai.
Começo pelo porquê.`);

N.push(`Fala: Maycon. Tempo: 50 s.

Por que distribuir? No fim de uma rodada, a gente espera que vários resultados cheguem juntos e que logo depois muita gente abra a tabela. Não temos dado do JIF que mostre isso, então o teste de carga simula esse cenário, mas não prova que ele acontece.
O que está no regulamento é o prazo: a instituição tem 2 horas para protestar, pelo Art. 135. A tabela precisa estar certa dentro dessa janela.
Se o protesto for aceito, o sistema retifica o placar e recalcula a chave.
Por isso a meta não é velocidade. A conta de uma chave é leve. A meta é a tabela continuar disponível e correta quando um processo cai.`);

N.push(`Fala: Maycon. Tempo: 50 s.

O caminho de um resultado tem seis passos. O mesário registra o placar. O Gateway valida pela regra da modalidade e grava o evento no banco como pendente. O Dispatcher pergunta ao anel quem é o worker dono da chave. O RabbitMQ entrega um aviso na fila desse worker. O worker trava a chave, aplica e recalcula a tabela inteira. E a tela mostra cada posição com o critério que decidiu.
O detalhe que segura tudo: o Gateway só responde que aceitou depois de gravar no banco. Se a fila ou o worker falharem depois disso, o resultado não se perde. O Felype mostra a arquitetura.`);

N.push(`Fala: Felype. Tempo: 50 s.

Em verde, o código que a gente escreveu. Em cinza, a infraestrutura.
O Angular fala só com o Gateway, por REST. O Gateway e o Dispatcher são uma aplicação Spring Boot: grava o evento no PostgreSQL e publica um aviso no RabbitMQ. Cada worker tem a sua fila, e a fila só leva o aviso de qual chave processar. Os workers são Spring Boot com o core dentro.
A linha tracejada é o heartbeat: cada worker avisa a cada segundo que está vivo. Tudo roda no k3s, que é a nossa VIM.
Uma limitação que a gente assume: o Dispatcher roda em uma réplica só, porque o anel fica em memória. Se ele cair, nenhum resultado aceito se perde, porque está no banco, e o k3s reinicia o pod.
O Maycon explica as escolhas de infraestrutura.`);

N.push(`Fala: Maycon. Tempo: 1 min.

Para cada peça, a escolha, o motivo e o que a gente descartou.
RabbitMQ, porque tem fila durável e confirmação manual: a mensagem só sai da fila quando o worker confirma. O Kafka é um log particionado, demais para o volume de uma competição, e o histórico a gente já tem no PostgreSQL.
k3s, porque é um Kubernetes completo e leve, roda em notebook e recria sozinho o pod que cai. O Docker Swarm é menos usado, e a gente queria aprender Kubernetes.
Spring Boot, porque AMQP, JPA e Actuator já vêm prontos e o grupo conhece Java. PostgreSQL guarda o histórico e faz a trava de cada chave. O k6 gera a carga, e a queda do worker é um comando do kubectl, então dá para repetir o mesmo cenário quantas vezes for preciso.
E o principal: o balanceamento e a tolerância a falhas não vêm de biblioteca. Os dois algoritmos são nossos.`);

N.push(`Fala: Maycon. Tempo: 1 min.

O balanceamento é hash consistente com carga limitada.
Workers e chaves ocupam posições num anel. Cada worker aparece em 64 pontos, para a divisão ficar uniforme. A chave cai numa posição, vai para o primeiro worker adiante, e se esse worker já está no teto, pula para o próximo.
O teto é a média de chaves por worker mais 25% de folga. Esse valor foi escolha nossa e ainda não foi calibrado.
Por que não round-robin? Porque os resultados da mesma chave precisam ir sempre para o mesmo worker, em ordem. No round-robin, dois workers recalculariam a mesma tabela ao mesmo tempo.
Quando um worker sai, só as chaves dele mudam de dono, e o teste do anel confere isso. Quando ele volta, só mudam as chaves de quem ficou acima do teto. A técnica é de Mirrokni, Thorup e Zadimoghaddam, 2018. A implementação é nossa.`);

N.push(`Fala: Maycon. Tempo: 50 s.

À esquerda, o começo do donoDe. Se a chave já tem dono, devolve o mesmo dono: é isso que garante a ordem. Se não tem worker nenhum, devolve null. Senão, calcula o teto contando a chave nova e acha a posição da chave no anel com o hash.
À direita, o resto. O caminho é o anel a partir da posição da chave, dando a volta. O primeiro worker abaixo do teto vira o dono. E o teto é a média de chaves por worker vezes 1,25, arredondada para cima.
Todos os métodos são synchronized, porque o anel é lido pelas requisições e alterado pelo detector de falhas ao mesmo tempo. Os testes conferem que a mesma chave vai sempre ao mesmo worker e que ninguém passa do teto. O Felype segue com a tolerância a falhas.`);

N.push(`Fala: Felype. Tempo: 1 min.

A tolerância a falhas tem três passos.
Detectar: cada worker manda heartbeat a cada segundo. Com 3 segundos de silêncio ele vira suspeito. Com 5 segundos é declarado morto. No teste, o worker derrubado foi declarado morto em 5,6 segundos: os 5 do limite e mais até 1 segundo até a próxima verificação.
Reatribuir: o Dispatcher tira o worker do anel. Só as chaves dele mudam de dono, e o novo dono recebe um aviso para cada uma delas.
Reprocessar: o novo dono trava a chave no banco e aplica o que estava pendente.
Embaixo, por que nada se perde e nada duplica. Vou mostrar no código.`);

N.push(`Fala: Felype. Tempo: 50 s.

À esquerda, o Gateway. Se o evento chega de novo com o mesmo identificador, ele devolve o recibo antigo e não grava outro. Se é novo, grava como pendente e só então avisa o worker. Se o aviso falhar, o evento já está no banco, e a varredura a cada 5 segundos avisa de novo.
À direita, o worker. Ele processa a chave e só depois confirma a mensagem com o ack. Se cair antes, o RabbitMQ entrega a mensagem de novo. Se der erro, ele descarta o aviso, e a varredura manda outro, porque o evento continua pendente no banco.
E não duplica porque o worker trava a chave e marca o evento como aplicado na mesma transação que grava o resultado. Se a mensagem chegar de novo, não tem mais nada pendente.`);

N.push(`Fala: Felype. Tempo: 50 s.

Nas rodadas que a gente mediu, nenhum resultado aceito se perdeu e a conferência final não achou duplicata nem tabela diferente. Poucas rodadas não provam que isso nunca acontece, mas é o que os testes mostraram.
Com os processos rodando na máquina, a rajada de 40 resultados por segundo durante um minuto teve p95 de 35,8 milissegundos. As 200 consultas simultâneas ficaram em 5,7. E matando um worker no meio da rajada, ele foi declarado morto em 5,6 segundos e as 14 chaves dele ganharam novo dono, sem perder nada.
No k3s a gente rodou a rajada, e o resultado foi o mesmo: 2401 registros, nenhuma falha e nenhuma tabela divergente. Os 23 testes de unidade passam no build.`);

N.push(`Fala: Felype. Tempo: 40 s.

O que entregamos: o código em módulos, com o core de POO separado do Spring; os manifestos do k3s; os scripts do k6 e da queda de worker; e a documentação.
E as limitações que a gente assume: o Dispatcher é ponto único de falha; a queda de worker foi medida com processos locais, e no k3s só rodamos a rajada; a folga e os tempos do detector não foram calibrados; e a leitura do empate de três que vira dois precisa ser confirmada com a comissão técnica.
Agora o sistema rodando, com a queda de um worker ao vivo.`);

module.exports = { notas: N };
