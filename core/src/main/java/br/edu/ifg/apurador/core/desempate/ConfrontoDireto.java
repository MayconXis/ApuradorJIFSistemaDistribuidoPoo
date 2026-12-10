package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.tabela.Campanha;
import br.edu.ifg.apurador.core.tabela.Partida;
import java.util.List;

public class ConfrontoDireto implements CriterioDesempate {

    @Override
    public String getNome() {
        return "Confronto direto";
    }

    @Override
    public boolean valePara(int quantidadeDeEmpatadas) {
        return quantidadeDeEmpatadas == 2;
    }

    @Override
    public int comparar(Campanha a, Campanha b, List<Partida> partidas) {
        for (Partida partida : partidas) {
            if (partida.envolve(a.getEquipe()) && partida.envolve(b.getEquipe())) {
                int placarDeA = partida.placarDe(a.getEquipe());
                int placarDeB = partida.placarDe(b.getEquipe());
                return Integer.compare(placarDeB, placarDeA);
            }
        }
        return 0;
    }
}
