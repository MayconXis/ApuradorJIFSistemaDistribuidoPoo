const N = [];

N.push(`QUEM FALA: Maria Eduarda. TEMPO: 40 s.

Boa noite, professor. Eu sou a Maria Eduarda, e comigo estão o Maycon e o Felype. Eu apresento o bloco de POO, e eles apresentam o de Sistemas Distribuídos.
O nosso projeto apura a classificação das chaves do JIF, os Jogos das Instituições Federais. Olhem a chave ao lado: três equipes, três pontos cada. Quem passa direto depende de regras que mudam de modalidade para modalidade, e o sistema precisa dizer qual critério decidiu cada posição.
(Os placares desta chave são fictícios.)`);

N.push(`QUEM FALA: Maria Eduarda. TEMPO: 1 min 10 s.

Hoje o boletim do JIF sai em PDF, e pelo que a gente encontrou a classificação é feita à mão ou em planilha. Essa parte é inferência nossa, não achamos fonte que descreva o processo.
O difícil é que cada modalidade tem a sua regra, e todas estão no regulamento nacional. No futsal e no handebol, vitória vale 3, empate 1 e derrota 0. No vôlei não existe empate, e os pontos dependem dos sets.
O WO também muda: no vôlei é fixo, no futsal e no handebol depende dos outros jogos da chave.
E o desempate: cada modalidade tem a sua lista, e a lista muda quando o empate é entre duas ou entre três equipes. Reparem no detalhe embaixo: o futsal olha gols marcados antes de sofridos, e o handebol faz o contrário.
Agora, como a gente organizou isso em classes.`);

N.push(`QUEM FALA: Maria Eduarda. TEMPO: 1 min 15 s.

Este é o resumo do diagrama de classes. O código de POO fica em um módulo chamado core, em Java puro, dividido em quatro pacotes, cada um com uma função.
Súmula tem os dados do jogo: Partida, Placar, Equipe e Disciplina. Todas são imutáveis: depois de criadas, não mudam.
Modalidade tem as regras. Modalidade é abstrata e declara três coisas que cada esporte responde do seu jeito: quantos pontos vale um placar, qual a lista de critérios e qual o placar do WO.
Desempate tem os critérios. Cada critério do regulamento é uma classe que implementa a interface CriterioDesempate.
E tabela tem a Chave, que registra os jogos, e o Classificador, que calcula a classificação.
O ponto principal: o Classificador só conhece a interface do critério e a Modalidade. Ele não sabe se está classificando futsal ou vôlei.`);

N.push(`QUEM FALA: Maria Eduarda. TEMPO: 1 min 15 s.

Nesta tabela está cada herança do core e o motivo.
Futsal e handebol pontuam igual e calculam o WO igual, então isso fica uma vez só na ModalidadeDeGols. Cada uma só define a sua lista de critérios. O vôlei herda direto de Modalidade, porque não tem empate e o WO dele é fixo.
Os oito critérios dividem nome, faixa de empate e escopo dos jogos, que ficam no CriterioBase. Cada um escreve só o comparar. Os três averages fazem a mesma conta, pró dividido por contra, e ela fica no CriterioDeAverage.
O Sorteio implementa a interface direto, porque não compara estatística nenhuma.
E onde não tem herança: a Chave tem uma Campanha por equipe, isso é composição. A Estatisticas só tem métodos static.
A regra que a gente seguiu: herança só quando as classes dividem código de verdade.`);

N.push(`QUEM FALA: Maria Eduarda. TEMPO: 1 min 15 s.

A solução está no Classificador. Ele ordena por pontos. Para cada grupo empatado, pede à modalidade a lista de critérios e percorre na ordem do regulamento, pulando o critério que não vale para aquele número de equipes.
O primeiro critério que separa alguém divide o grupo em blocos. A equipe que ficou sozinha está resolvida e entra na tabela com o nome do critério que a decidiu. O bloco que continua empatado volta ao começo da lista.
Se nenhum critério separa, as posições ficam pendentes de sorteio, porque o sorteio é feito fora do sistema.
O polimorfismo está aqui: o separar chama comparar em cada critério sem saber qual critério é. Cada objeto responde com a sua regra. Agora, mais dois trechos de código.`);

N.push(`QUEM FALA: Maria Eduarda. TEMPO: 1 min.

À esquerda, a lista do futsal. A ordem da lista é a própria regra do Art. 62. No handebol, gols sofridos vem antes de gols marcados. Para mudar isso não precisa mexer no Classificador: cada modalidade devolve a sua lista.
À direita, como um ponto nasce. Quando a Chave registra uma partida, ela pergunta à modalidade quantos pontos o placar vale para cada lado e atualiza a campanha das duas equipes.
A Campanha não tem setters, e o método registrar dela não é público: é de pacote. Só a Chave, que está no mesmo pacote, consegue chamar. Então ponto só nasce de partida registrada.`);

N.push(`QUEM FALA: Maria Eduarda. TEMPO: 1 min.

Este é o empate da capa. As três equipes têm 3 pontos. Com três empatadas não vale o confronto direto. O saldo separa o IFCE. Sobram IFG e IFSP.
O regulamento não diz se a lista recomeça quando o empate diminui. Na nossa leitura recomeça, e o confronto direto põe o IFG em 2º. Na outra leitura, gols marcados poria o IFSP em 2º.
Essa escolha está em um método só, protected, que devolve true. Por ser protected, um teste cria uma subclasse que devolve false e confere a outra leitura. Se a comissão técnica decidir diferente, muda uma linha.
O core tem 37 testes passando, e roda sem Spring.`);

N.push(`QUEM FALA: Maria Eduarda, que também opera a interface. TEMPO: 30 s, mais cerca de 2 min com o sistema rodando.

Agora o sistema rodando. Eu vou carregar o exemplo do empate triplo, que cria a chave e registra os três placares.
(Aba Classificação.) Aqui está a mesma resposta do slide anterior: IFCE em 1º por saldo de gols, IFG e IFSP por confronto direto. Cada posição mostra o critério que a decidiu.
(Registrar IFSP x IFCE como 4 x 4.) Protesto aceito: o placar mudou e a tabela foi recalculada. O IFCE agora tem 4 pontos.
A tela não tem regra nenhuma: ela chama a API, e quem calcula é o core que a gente mostrou. Como isso roda distribuído, a gente mostra no bloco de Sistemas Distribuídos.
Obrigada. Agora o Maycon e o Felype mostram a parte de Sistemas Distribuídos. Ficamos à disposição para perguntas no fim.
(O sistema precisa estar no ar antes da aula: docker compose up --build, interface em http://localhost:4200, ou o k3s, se já estiver de pé para o bloco de SD.)`);

N.push(`APOIO. Não faz parte da fala. Use se o professor perguntar sobre uma classe que não está no resumo: aqui estão todas, com atributos, métodos e visibilidade.`);

module.exports = { notas: N };
