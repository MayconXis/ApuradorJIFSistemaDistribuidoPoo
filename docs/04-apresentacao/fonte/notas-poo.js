const N = [];

N.push(`Fala: Maria Eduarda. Tempo: 40 s.

Boa noite, professor. Eu sou a Maria Eduarda, e comigo estão o Maycon e o Felype. Eu apresento o bloco de POO, e eles apresentam o de Sistemas Distribuídos.
O nosso projeto apura a classificação das chaves do JIF, os Jogos das Instituições Federais. Olhem a chave ao lado: três equipes, três pontos cada. Quem passa direto depende de regras que mudam de modalidade para modalidade, e o sistema precisa dizer qual critério decidiu cada posição.
(Os placares desta chave são fictícios.)`);

N.push(`Fala: Maria Eduarda. Tempo: 1 min.

Hoje o boletim do JIF sai em PDF, e pelo que a gente encontrou a classificação é feita à mão ou em planilha. Não achamos nenhum documento que descreva esse processo.
O difícil é que cada modalidade tem a sua regra, e todas estão no regulamento nacional. No futsal e no handebol, vitória vale 3, empate 1 e derrota 0. No vôlei não existe empate, e os pontos dependem dos sets.
O desempate também muda. Cada modalidade tem a sua lista, sempre na ordem do regulamento. O confronto direto só vale quando o empate é entre duas equipes. Se nenhum critério separar, fica para o sorteio, que é feito fora do sistema.
O regulamento tem mais critérios, como cartões, sanções e averages. A gente deixou esses de fora para caber no prazo.
Reparem no detalhe embaixo: o futsal olha gols marcados antes de sofridos, e o handebol faz o contrário. Agora, como a gente organizou isso em classes.`);

N.push(`Fala: Maria Eduarda. Tempo: 1 min 10 s.

Este é o resumo do diagrama de classes. O código de POO fica em um módulo chamado core, em Java puro, dividido em três pacotes.
Tabela tem a Chave, que registra os jogos, a Campanha de cada equipe, a Partida, o Classificador, que calcula a classificação, e a Posicao, que é cada linha da tabela.
Modalidade tem as regras. Modalidade é abstrata: ela já sabe a pontuação padrão, 3, 1 e 0, e obriga cada esporte a dizer a sua lista de critérios. O vôlei sobrescreve a pontuação, porque joga por sets.
Desempate tem os critérios. Cada critério é uma classe que implementa a interface CriterioDesempate.
O ponto principal: o Classificador não sabe se está classificando futsal ou vôlei. Ele só pede a lista de critérios para a modalidade e usa cada um pela interface.`);

N.push(`Fala: Maria Eduarda. Tempo: 1 min.

Nesta tabela está cada herança do core e o motivo.
Futsal e handebol herdam de Modalidade e usam a pontuação que já vem da classe mãe. Cada uma só define a sua lista de critérios. O vôlei também herda, mas sobrescreve pontosPara e validar, porque só aceita 2 a 0 ou 2 a 1 em sets.
Os critérios implementam a interface. Saldo, Marcados e MenosSofridos recebem o nome no construtor, então a mesma classe Saldo vira saldo de gols no futsal e saldo de sets no vôlei.
E onde não tem herança: a Chave tem uma Campanha por equipe e a lista de partidas, isso é composição. Partida, Campanha e Posicao só guardam dados, com atributos privados.
A regra que a gente seguiu: herança só quando as classes dividem código de verdade.`);

N.push(`Fala: Maria Eduarda. Tempo: 1 min 15 s.

A solução está no Classificador. Ele ordena por pontos. Para cada grupo empatado, pede à modalidade a lista de critérios e percorre na ordem, pulando o critério que não vale para aquele número de equipes.
O primeiro critério que separa alguém divide o grupo. A equipe que ficou sozinha está resolvida e entra na tabela com o nome do critério que a decidiu. O grupo que continua empatado chama o mesmo método de novo, e a lista recomeça para ele.
Se nenhum critério separa, as posições ficam marcadas como sorteio, porque o sorteio é feito fora do sistema.
O polimorfismo está aqui: o separar chama comparar em cada critério sem saber qual critério é. Cada objeto responde com a sua regra. Agora, mais dois trechos de código.`);

N.push(`Fala: Maria Eduarda. Tempo: 1 min.

À esquerda, a lista do futsal. A ordem da lista é a própria regra do Art. 62. No handebol, gols sofridos vem antes de gols marcados. Para mudar isso não precisa mexer no Classificador: cada modalidade devolve a sua lista.
À direita, como um ponto nasce. Quando a Chave registra uma partida, ela valida o placar pela modalidade, pergunta quantos pontos o placar vale para cada lado e atualiza a campanha das duas equipes.
O registrar da Campanha não é público: não tem modificador, então é de pacote. Só a Chave, que está no mesmo pacote, consegue chamar. Então ponto só nasce de partida validada.`);

N.push(`Fala: Maria Eduarda. Tempo: 1 min.

Este é o empate da capa. As três equipes têm 3 pontos e uma vitória cada. Com três empatadas não vale o confronto direto. O saldo separa o IFCE, com mais 2. Sobram IFG e IFSP, as duas com menos 1.
A lista recomeça para as duas, e agora o confronto direto vale: o IFG ganhou do IFSP por 3 a 1, então fica em 2º.
O regulamento não deixa claro se a lista recomeça quando o empate diminui. Essa é a nossa leitura, e está registrada como suposição.
À direita, o teste que confere exatamente essa tabela. O core tem 14 testes passando, e roda sem Spring.`);

N.push(`Fala: Maria Eduarda, que também opera a interface. Tempo: 30 s, mais cerca de 2 min com o sistema rodando.

Agora o sistema rodando. Eu vou carregar o exemplo do empate triplo, que cria a chave e registra os três placares.
(Aba Classificação.) Aqui está a mesma resposta do slide anterior: IFCE em 1º por saldo de gols, IFG e IFSP por confronto direto. Cada posição mostra o critério que a decidiu.
(Registrar IFCE x IFSP como 4 x 4.) Protesto aceito: o placar mudou e a tabela foi recalculada. O IFCE agora tem 4 pontos.
(Registrar de novo 3 x 4 para voltar ao empate.)
A tela não tem regra nenhuma: ela chama a API, e quem calcula é o core que a gente mostrou. Como isso roda distribuído, a gente mostra no bloco de Sistemas Distribuídos.
Obrigada. Agora o Maycon e o Felype mostram a parte de Sistemas Distribuídos. Ficamos à disposição para perguntas no fim.
(O sistema precisa estar no ar antes da aula, no k3s: interface no IP da VM.)`);

N.push(`Slide de apoio, fora da fala. Use se o professor perguntar sobre uma classe que não está no resumo: aqui estão todas, com atributos, métodos e visibilidade.`);

module.exports = { notas: N };
