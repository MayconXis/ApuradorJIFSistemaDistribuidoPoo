# Diagramas do Apurador JIF

Cada diagrama tem a fonte em texto (`.mmd`, sintaxe do Mermaid) e a imagem gerada (`.png`). Para editar, abra o `.mmd` no editor do Mermaid (mermaid.live) ou no próprio GitHub, que desenha o arquivo. Para gerar a imagem de novo: `mmdc -i 03-classes-core.mmd -o 03-classes-core.png -s 2 -b white`.

| # | Diagrama | O que mostra |
|---|---|---|
| 1 | Casos de uso | Atores, casos de uso, inclusão e extensão |
| 2 | Requisitos | Os requisitos principais e a classe ou o módulo que atende cada um |
| 3 | Classes do core | Classes de POO com atributos, métodos, herança, interface e composição |
| 4 | Componentes | Os módulos do projeto e as dependências entre eles |
| 5 | Implantação | Os pods no k3s e o protocolo de cada ligação |
| 6 | Sequência do registro | O caminho de um resultado, da tela até a tabela gravada |
| 7 | Sequência da queda | Detecção da falha, reatribuição das chaves e volta do worker |
| 8 | Estados da partida | AGENDADA, HOMOLOGADA e RETIFICADA |
| 9 | Classes do cluster | O anel, o detector de falhas e quem usa os dois |

## 1. Casos de uso

![Casos de uso](01-casos-de-uso.png)

## 2. Requisitos

![Requisitos](02-requisitos.png)

## 3. Classes do core

![Classes do core](03-classes-core.png)

## 4. Componentes

![Componentes](04-componentes.png)

## 5. Implantação no k3s

![Implantação](05-implantacao-k3s.png)

## 6. Sequência: registrar resultado

![Registro](06-sequencia-registro.png)

## 7. Sequência: queda de um worker

![Queda](07-sequencia-queda-worker.png)

## 8. Estados da partida

![Estados](08-estados-partida.png)

## 9. Classes do cluster

![Classes do cluster](09-classes-cluster.png)
