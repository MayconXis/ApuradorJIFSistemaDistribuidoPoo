package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.sumula.Equipe;
import br.edu.ifg.apurador.core.sumula.Partida;
import java.util.Collection;

public final class ConfrontoDireto extends CriterioBase {

    private final RegraDePontuacao regra;

    public ConfrontoDireto(RegraDePontuacao regra) {
        this(regra, 2, 2);
    }

    public ConfrontoDireto(RegraDePontuacao regra, int minimo, int maximo) {
        super(maximo == 2 ? "Confronto direto" : "Pontos no confronto direto", minimo, maximo, true);
        if (regra == null) {
            throw new IllegalArgumentException("O confronto direto precisa da regra de pontuação.");
        }
        this.regra = regra;
    }

    @Override
    public int comparar(Equipe a, Equipe b, Collection<Partida> jogos) {
        return maiorNaFrente(Estatisticas.pontos(a, jogos, regra), Estatisticas.pontos(b, jogos, regra));
    }
}
