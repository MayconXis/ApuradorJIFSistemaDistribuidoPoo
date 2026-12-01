const N = [];

N.push(`QUEM FALA: Maycon. TEMPO: 30 s.

Agora a parte de Sistemas Distribuídos do mesmo projeto. No bloco de POO a gente mostrou como a classificação é calculada. Aqui a pergunta é outra: como essa apuração roda em vários processos e continua certa quando um deles cai.
Começo pelo porquê.`);

N.push(`QUEM FALA: Maycon. TEMPO: 50 s.

Por que distribuir? Separando o que é fato do que é hipótese.
Hipótese nossa: no fim de uma rodada, vários resultados chegam juntos, e logo depois muita gente abre a tabela. Não temos dado do JIF que prove isso. O teste de carga reproduz a hipótese, não comprova.
Fato: o regulamento dá 2 horas para a instituição protestar, no Art. 135. A tabela precisa estar certa dentro dessa janela.
Proposta nossa: se o protesto for aceito, o sistema retifica o placar e recalcula a chave.
Por isso a meta não é velocidade. A conta de uma chave é leve. A meta é a tabela continuar disponível e correta quando um processo cai.`);

N.push(`QUEM FALA: Maycon. TEMPO: 50 s.

O caminho de um resultado tem seis passos. O mesário registra o placar. O Gateway valida pela regra da modalidade e grava o evento no banco como pendente. O Dispatcher pergunta ao anel quem é o worker dono da chave. O RabbitMQ entrega um aviso na fila desse worker. O worker trava a chave, aplica e recalcula a tabela inteira. E a tela mostra cada posição com o critério que decidiu.
O detalhe que segura tudo: o Gateway só responde que aceitou depois de gravar no banco. Se a fila ou o worker falharem depois disso, o resultado não se perde. O Felype mostra a arquitetura.`);

N.push(`QUEM FALA: Felype. TEMPO: 50 s.

Em verde, o código que a gente escreveu. Em cinza, a infraestrutura.
O Angular fala só com o Gateway, por REST. O Gateway e o Dispatcher são uma aplicação Spring Boot: grava o evento no PostgreSQL e publica um aviso no RabbitMQ. Cada worker tem a sua fila, e a fila é a partição dele. Os workers são Spring Boot com o core dentro.
A linha tracejada é o heartbeat: cada worker avisa a cada segundo que está vivo. Tudo roda no k3s, que é a nossa VIM.
Uma limitação que a gente assume: o Dispatcher roda em uma réplica só, porque o anel fica em memória. Se ele cair, nenhum resultado aceito se perde, porque está no banco, e o k3s reinicia o pod.
O Maycon explica as escolhas de infraestrutura.`);

N.push(`QUEM FALA: Maycon. TEMPO: 1 min.

Para cada peça, a escolha, o motivo e o que a gente descartou.
RabbitMQ, porque tem fila durável, confirmação manual e dead letter queue. O Kafka é um log particionado, demais para o volume de uma competição, e o histórico a gente já tem no PostgreSQL.
k3s, porque é um Kubernetes completo e leve, roda em notebook, e o Chaos Mesh, que usamos para injetar falhas, só funciona em Kubernetes.
Spring Boot, porque AMQP, JPA e Actuator já vêm prontos e o grupo conhece Java. PostgreSQL guarda o histórico e faz a trava de cada chave. k6 e Chaos Mesh repetem o mesmo cenário quantas vezes for preciso.
E o principal: o balanceamento e a tolerância a falhas não vêm de biblioteca. Os dois algoritmos são nossos.`);

N.push(`QUEM FALA: Maycon. TEMPO: 1 min.

O balanceamento é hash consistente com carga limitada.
Workers e chaves ocupam posições num anel. Cada worker aparece em 64 pontos, para a divisão ficar uniforme. A chave cai numa posição, vai para o primeiro worker adiante, e se esse worker já está no teto, pula para o próximo.
O teto é a média de chaves por worker mais 25% de folga. A folga é suposição nossa.
Por que não round-robin? Porque os resultados da mesma chave precisam ir sempre para o mesmo worker, em ordem. No round-robin, dois workers recalculariam a mesma tabela ao mesmo tempo.
Quando um worker sai, só as chaves dele mudam de dono. No teste em memória, com 30 chaves, mudaram exatamente as 8 dele. A técnica é de Mirrokni, Thorup e Zadimoghaddam, 2018. A implementação é nossa.`);

N.push(`QUEM FALA: Maycon. TEMPO: 50 s.

À esquerda, o donoDe. Se a chave já tem dono, devolve o mesmo dono: é isso que garante a ordem. Se não tem, calcula o teto contando a chave nova e procura um worker.
À direita, o teto: a média vezes 1,25, arredondada para cima. E a procura: anda no anel a partir da posição da chave e devolve o primeiro worker abaixo do teto.
Todos os métodos são synchronized, porque o anel é lido pelas requisições e alterado pelo detector de falhas ao mesmo tempo. O teste TA-01 confere que nenhum worker passa do teto em 500 operações aleatórias. O Felype segue com a tolerância a falhas.`);

N.push(`QUEM FALA: Felype. TEMPO: 1 min.

A tolerância a falhas tem três passos.
Detectar: cada worker manda heartbeat a cada segundo. Com 3 segundos de silêncio ele vira suspeito. Com 5 segundos é declarado morto. Esses tempos são suposição nossa.
Reatribuir: o Dispatcher tira o worker do anel. Só as chaves dele mudam de dono, e o novo dono recebe um aviso para cada chave com pendência.
Reprocessar: o novo dono trava a chave no banco e aplica o que estava pendente.
Embaixo, por que nada se perde e nada duplica. Vou mostrar no código.`);

N.push(`QUEM FALA: Felype. TEMPO: 50 s.

À esquerda, o Gateway. Primeiro valida pela regra da modalidade. Depois grava o evento como pendente. Só então avisa o worker. Se o aviso falhar, o evento já está no banco, e uma varredura periódica entrega depois.
À direita, o worker. Ele processa a chave e só depois confirma a mensagem com o ack. Se cair antes, o RabbitMQ entrega a mensagem de novo. Se der erro, o nack devolve para a fila.
E não duplica porque o worker trava a chave e marca o evento como aplicado na mesma transação que grava o resultado. Se a mensagem chegar de novo, não tem mais nada pendente.`);

N.push(`QUEM FALA: Felype. TEMPO: 50 s.

O zero é a meta, e nas rodadas que a gente mediu ele também foi o resultado: nenhum evento aceito se perdeu e a auditoria final não achou duplicata. Poucas rodadas não provam que nunca acontece.
No k3s, matando um worker com o Chaos Mesh, as chaves dele tiveram novo dono em 5,8 segundos. Atrasar a rede em 300 milissegundos não derrubou ninguém. Atrasar o heartbeat em 2,5 segundos fez o detector declarar o worker morto, o falso positivo que a gente previa, e mesmo assim deu zero perdidos.
Uma rodada da rajada teve p95 de 6 segundos, que a gente não sabe explicar. E na primeira vez o atraso do Chaos Mesh nem chegou ao tráfego: só vimos porque medimos.`);

N.push(`QUEM FALA: Felype. TEMPO: 40 s.

O que entregamos: o código em módulos, com o core de POO separado do Spring; os manifestos do k3s; os scripts do k6 e do Chaos Mesh; e a documentação.
O que falta validar, e a gente deixa claro: a leitura do empate reduzido, as duas hipóteses de uso, os parâmetros dos algoritmos e o Gateway como ponto único de falha.
Agora o sistema rodando, com a queda de um worker ao vivo.`);

module.exports = { notas: N };
