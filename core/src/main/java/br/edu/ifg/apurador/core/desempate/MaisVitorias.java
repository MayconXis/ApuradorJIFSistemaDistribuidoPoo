package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.tabela.Campanha;
import br.edu.ifg.apurador.core.tabela.Partida;
import java.util.List;

public class MaisVitorias implements CriterioDesempate {

    @Override
    public String getNome() {
        return "Vitórias";
    }

    @Override
    public boolean valePara(int quantidadeDeEmpatadas) {
        return true;
    }

    @Override
    public int comparar(Campanha a, Campanha b, List<Partida> partidas) {
        return Integer.compare(b.getVitorias(), a.getVitorias());
    }
}
