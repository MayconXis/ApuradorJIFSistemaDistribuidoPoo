# Apresentações de POO e de Sistemas Distribuídos

O projeto é apresentado em dois blocos no mesmo dia: primeiro o de Programação Orientada a Objetos, depois o de Sistemas Distribuídos. O bloco de SD não repete o problema nem as regras das modalidades, que já saíram no bloco de POO.

| Arquivo | O que é |
|---|---|
| `apresentacao-poo.pptx` e `apresentacao-poo.pdf` | Bloco de POO: 8 lâminas e 1 de apoio (o diagrama de classes completo), com o roteiro de fala nas notas |
| `apresentacao-sd.pptx` e `apresentacao-sd.pdf` | Bloco de SD: 11 lâminas, com o roteiro de fala nas notas |
| `telas/` | Capturas da interface rodando |
| `fonte/` | Geradores dos decks (`gerar-poo.js`, `gerar.js` e `gerar-proposta.js`, com a base comum em `comum.js`) e as notas de cada um |

## O formato que o professor pediu

Seminário para a turma, com cerca de 10 minutos. Os slides trazem o problema, como a arquitetura do código foi pensada (com diagrama UML), a solução e os trechos principais do código. No fim, o código rodando e as perguntas. Não é preciso usar todo o conteúdo da disciplina, só o que faz sentido para a solução. O que ele vê como diferencial: cada classe com uma função própria e herança só onde faz sentido. A lâmina 4 do bloco de POO responde a isso diretamente.

Para a execução, o nosso projeto já tem interface, então o código rodando é o próprio sistema, no k3s (ou com `docker compose up --build` em `http://localhost:4200`).

## Bloco de POO

A Maria Eduarda apresenta sozinha este bloco, e também opera a interface no sistema rodando.

| Lâmina | Título | Quem fala | Tempo |
|---|---|---|---|
| 1 | Apuração de competições do JIF | Maria Eduarda | 40 s |
| 2 | As regras mudam de modalidade para modalidade | Maria Eduarda | 1 min |
| 3 | Diagrama de classes do core | Maria Eduarda | 1 min 10 s |
| 4 | Herança, interface e composição | Maria Eduarda | 1 min |
| 5 | Como o desempate é calculado | Maria Eduarda | 1 min 15 s |
| 6 | Trechos do código | Maria Eduarda | 1 min |
| 7 | O empate triplo da capa | Maria Eduarda | 1 min |
| 8 | O sistema rodando | Maria Eduarda, que também opera a interface | 30 s, mais cerca de 2 min de sistema |
| 9 | Diagrama de classes completo (apoio) | Só para perguntas | |

Total: cerca de 8 min de fala e 2 min de sistema rodando.

## Bloco de Sistemas Distribuídos

Maycon e Felype dividem este bloco. A Maria Eduarda não fala, mas ajuda na interface da demonstração.

| Lâmina | Título | Quem fala | Tempo |
|---|---|---|---|
| 1 | Apuração de competições do JIF | Maycon | 30 s |
| 2 | Por que distribuir a apuração | Maycon | 50 s |
| 3 | O caminho de um resultado | Maycon | 50 s |
| 4 | Arquitetura | Felype | 50 s |
| 5 | Infraestrutura | Maycon | 1 min |
| 6 | Balanceamento: hash consistente com carga limitada | Maycon | 1 min |
| 7 | Balanceamento no código | Maycon | 50 s |
| 8 | Tolerância a falhas | Felype | 1 min |
| 9 | Tolerância a falhas no código | Felype | 50 s |
| 10 | Resultados dos testes | Felype | 50 s |
| 11 | Entregas e limitações | Felype | 40 s |

Total: cerca de 9 min de fala, mais a demonstração. Por pessoa: Maycon 5 min, Felype 4 min 10 s. O Maycon passa a palavra ao Felype na lâmina 4, recebe de volta na 5 e passa de novo na 8. O Felype também narra a demonstração.

Se o bloco de SD tiver 10 minutos contando a demonstração, passem rápido pelas lâminas 3 e 10.

## Como gerar os decks de novo

Precisa do Node e do pacote `pptxgenjs`. A proposta de solução (`docs/01-proposta/`) sai do mesmo gerador.

```bash
cd docs/04-apresentacao/fonte
npm install pptxgenjs
node gerar-poo.js ../apresentacao-poo.pptx
node gerar.js ../apresentacao-sd.pptx
node gerar-proposta.js ../../01-proposta/proposta-de-solucao-sd.pptx
cd .. && soffice --headless --convert-to pdf apresentacao-poo.pptx apresentacao-sd.pptx
cd ../01-proposta && soffice --headless --convert-to pdf proposta-de-solucao-sd.pptx
```
