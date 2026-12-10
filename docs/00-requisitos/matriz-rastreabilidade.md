# Matriz de rastreabilidade: Apurador JIF

Liga cada requisito ao componente que o atende, ao teste que o verifica e ao lugar em que ele aparece no relatório e na apresentação. A coluna Responsável indica quem do grupo cuidou de cada item.

Correspondência dos identificadores com o documento de requisitos no modelo da disciplina: RF-01 é o RFn - 001, RNF-01 é o RnF - 001, e assim por diante.

## Legenda

**Componentes**

| Sigla | Componente | Onde fica | Responsável |
|---|---|---|---|
| CORE | Domínio de POO: modalidades, critérios, classificador | `core/` | Maria Eduarda |
| ANEL | Hash consistente com carga limitada | `cluster/.../AnelDeHash.java` | Maycon |
| DET | Detector de falhas por heartbeat | `cluster/.../DetectorDeFalhas.java` | Felype |
| COORD | Coordenador: despacho, reatribuição, varredura e painel | `dispatcher/.../Coordenador.java` | Felype |
| APUR | Aplicação dos eventos e recálculo da tabela | `worker/.../ApuracaoService.java` | Felype |
| PERS | Entidades e repositórios JPA | `persistencia/` | Felype |
| GW | Gateway: API REST | `dispatcher/` (`ChaveService` com a Maria Eduarda, `ResultadoService` com o Maycon) | Maycon e Maria Eduarda |
| WK | Worker: consumo da fila e heartbeat | `worker/` (`TarefaListener`, `HeartbeatSender`) | Felype |
| FE | Interface Angular | `frontend/` | Maycon |
| K8S | Manifestos do k3s | `k8s/` | Maycon |

**Testes**

| ID | Teste | Tipo | Situação | Responsável |
|---|---|---|---|---|
| TU-01 | `EmpateTriploTest` | Unitário do core | Executado, passou (01/12/2026) | Maria Eduarda |
| TU-02 | `ModalidadeTest` | Unitário do core | Executado, passou (01/12/2026) | Maria Eduarda |
| TU-03 | `ChaveTest` | Unitário do core | Executado, passou (01/12/2026) | Maria Eduarda |
| TA-01 | `AnelDeHashTest` | Algoritmo de balanceamento | Executado, passou (01/12/2026) | Maycon |
| TA-02 | `DetectorDeFalhasTest` | Algoritmo de tolerância a falhas | Executado, passou (01/12/2026) | Felype |
| TI-01 | Demonstração com o sistema inteiro | Sistema inteiro, processos locais | Executado (01/12/2026) | Felype |
| TC-01 | `carga/rajada-resultados.js` | Carga com k6 | Executado fora do k3s (01/12/2026): 0 perdidos, 0 duplicatas | Maycon |
| TC-02 | `carga/consultas-simultaneas.js` | Carga com k6 | Executado fora do k3s (01/12/2026): p95 de 5,7 ms | Maycon |
| TF-01 | Worker morto no meio da rajada | Falha | Executado fora do k3s com `kill -9` (01/12/2026): MORTO em 5642 ms, 0 perdidos | Felype |
| TM-01 | Demonstração no k3s | Manual | Pendente | Os três |
| TM-02 | Implantação do zero pelo README | Manual | Pendente | Maria Eduarda |

As saídas estão em `docs/03-relatorio/saida-dos-testes/` (TU e TA) e em `carga/resultados/fora-do-k3s/` (TC e TF).

**Relatório e apresentação**: R-n é a seção n do relatório técnico (`docs/03-relatorio/relatorio-tecnico.md`). L-n é a lâmina n do deck de SD e P-n, a lâmina n do deck de POO.

## Requisitos funcionais

| Requisito | Descrição curta | Componentes | Testes | Relatório | Lâmina |
|---|---|---|---|---|---|
| RF-01 | Cadastrar chave e gerar partidas | GW, PERS, FE | TI-01 | R-3 | L-3 |
| RF-02 | Registrar resultado | FE, GW, PERS, COORD | TI-01, TC-01 | R-3, R-6 | L-3, L-9 |
| RF-03 | Validar resultado pela modalidade | CORE, GW | TU-02, TU-03, TI-01 | R-7 | P-2, P-6 |
| RF-04 | Registrar WO | Fora do escopo | | R-1, R-9 | P-2 |
| RF-05 | Calcular pontuação e ordenar | CORE, APUR | TU-01, TU-02 | R-7 | P-2, P-5 |
| RF-06 | Desempatar pela ordem do regulamento | CORE | TU-01, TU-02, TU-03 | R-2, R-7 | P-5, P-7 |
| RF-07 | Informar o critério decisivo | CORE, FE | TU-01, TI-01 | R-7 | P-7, P-8 |
| RF-08 | Sinalizar sorteio | CORE, FE | TU-03 | R-2 | P-2 |
| RF-09 | Consultar classificação | GW, PERS, FE | TI-01, TC-02 | R-3 | P-8 |
| RF-10 | Retificar e recalcular | GW, APUR, PERS | TI-01 | R-6 | P-8 |
| RF-11 | Consultar andamento do evento | GW, PERS | TI-01 | R-3 | |
| RF-12 | Painel do cluster | FE, GW, COORD | TI-01 | R-8 | L-4 |
| RF-13 | Listar chaves e partidas | GW, PERS, FE | TI-01 | R-3 | |
| RF-14 | Isolar mensagem que falha | Fora do escopo | | R-6 | |
| RF-15 | Conferir consistência | GW, CORE, PERS | TI-01, TC-01, TF-01 | R-8 | L-10 |

## Requisitos não funcionais

| Requisito | Descrição curta | Componentes | Testes | Relatório | Lâmina |
|---|---|---|---|---|---|
| RNF-01 | Disponibilidade na queda de worker | DET, COORD, ANEL, K8S | TA-02, TF-01 | R-6, R-8 | L-8, L-9, L-10 |
| RNF-02 | Durabilidade, zero perdidos | GW, PERS, COORD | TI-01, TC-01, TF-01 | R-6, R-8 | L-8, L-9, L-10 |
| RNF-03 | Idempotência, zero duplicatas | APUR, PERS | TI-01, TC-01, TF-01 | R-6, R-8 | L-8, L-9, L-10 |
| RNF-04 | Ordenação por chave | ANEL, APUR, PERS | TA-01, TI-01 | R-5, R-6 | L-6, L-7 |
| RNF-05 | Hash consistente com carga limitada | ANEL, COORD | TA-01 | R-5 | L-6, L-7 |
| RNF-06 | Detector por heartbeat | DET, COORD, WK | TA-02, TF-01 | R-6 | L-8 |
| RNF-07 | Movimento mínimo de chaves | ANEL | TA-01 | R-5 | L-6 |
| RNF-08 | Observabilidade | GW, WK, FE | TI-01 | R-3 | L-4 |
| RNF-09 | Implantação reproduzível | K8S, README | TM-02 | R-3 | L-5, L-11 |
| RNF-10 | Nova modalidade sem mudar o Classificador | CORE | TU-02 | R-7 | P-3, P-4 |
| RNF-11 | Core testável sem infraestrutura | CORE | TU-01 a TU-03 | R-7 | P-7 |
| RNF-12 | Latência sob rajada | GW, WK, PERS | TC-01, TC-02 | R-8 | L-10 |
| RNF-13 | Restrições de tecnologia | Todos | Revisão de código | R-4 | L-5 |
| RNF-14 | Recuperação do Gateway | COORD, PERS, K8S | Não testado | R-6 | L-11 |

## Regras de negócio

| Regra | Artigo | Onde está | Teste |
|---|---|---|---|
| RN-01, RN-02 | Arts. 28 e 29 | `ChaveService.criar` (todos contra todos) e `Chave` | TU-03 |
| RN-03 | Art. 61 | `Modalidade.pontosPara`, usada pelo `Futsal` | TU-02 |
| RN-04 | Art. 61, parágrafo único | Fora do escopo | |
| RN-05, RN-06 | Art. 62 | `Futsal.criterios` e `ConfrontoDireto.valePara` | TU-01, TU-03 |
| RN-07 | Art. 66 | `Modalidade.pontosPara`, usada pelo `Handebol` | TU-02 |
| RN-08, RN-09 | Art. 67 | `Handebol.criterios` | TU-02 |
| RN-10 | Art. 67 (sanções) | Fora do escopo | |
| RN-11 | Art. 111 | `Voleibol.validar` | TU-02 |
| RN-12 | Art. 112 | `Voleibol.pontosPara` | TU-02 |
| RN-13 | Art. 112, parágrafo único | Fora do escopo | |
| RN-14 | Art. 113 | `Voleibol.criterios` | TU-02 |
| RN-15 | Art. 135, parágrafo único | Motiva RF-07 e RF-10 | TI-01 |

## Suposições

| Suposição | Onde está | Teste |
|---|---|---|
| SUP-01 | `Classificador.desempatar` chama a si mesmo para o grupo que continua empatado | TU-01 |
| SUP-02, SUP-03, SUP-05 | Fora do escopo | |
| SUP-04 | `Campanha` soma todos os jogos da chave | TU-02 |
| SUP-06 | `Classificador.desempatar` marca "Sorteio" | TU-03 |
| SUP-07 | `PartidaEntidade` (AGENDADA, HOMOLOGADA, RETIFICADA) | TI-01 |
| SUP-08 | `ApuracaoService` (retificação) | TI-01 |
